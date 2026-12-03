#!/usr/bin/env node
/**
 * Sync curated wedding photos into the site.
 *
 * Source layout (Drive folder or local folder):
 *   highlights/
 *     01 Morning ceremony/   -> album "Morning ceremony"
 *     02 Water blessing/     -> album "Water blessing"
 *     photo.jpg              -> album "Highlights" (files directly in the root)
 *   A leading "01 " / "01-" / "01_" only sets the order and is stripped from the title.
 *
 * Output:
 *   public/wedding/<album>/<photo>.webp   (max 1600px, EXIF/GPS stripped)
 *   data/wedding-photos.json              (manifest read by the gallery)
 *
 * Usage:
 *   Google Drive (folder shared as "Anyone with the link"):
 *     set GOOGLE_DRIVE_API_KEY and WEDDING_DRIVE_FOLDER_ID in .env.local, then
 *     npm run sync-photos
 *   Local folder (e.g. downloaded from Drive):
 *     npm run sync-photos -- --local "D:/wedding/highlights"
 *
 * Re-running is incremental: existing outputs are kept, removed photos are deleted.
 */
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(ROOT, "public", "wedding");
const MANIFEST = path.join(ROOT, "data", "wedding-photos.json");
const MAX_EDGE = 1600;
const QUALITY = 78;
const CONCURRENCY = 4;
const IMAGE_EXT = /\.(jpe?g|png|webp|tiff?)$/i;
const ROOT_ALBUM_TITLE = "Highlights";

const args = process.argv.slice(2);
const localIdx = args.indexOf("--local");
const localDir = localIdx >= 0 ? args[localIdx + 1] : null;

const shortHash = (s) => crypto.createHash("sha1").update(s).digest("hex").slice(0, 12);
const cleanTitle = (name) => name.replace(/^\d+\s*[-_.)]?\s*/, "").trim() || name;
const byName = (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true });

// ---------- sources ----------

async function localSource(dir) {
  const abs = path.resolve(dir);
  const entries = (await fs.readdir(abs, { withFileTypes: true })).sort(byName);
  const albums = [];

  const toPhotos = async (folder) =>
    (await fs.readdir(folder, { withFileTypes: true }))
      .filter((e) => e.isFile() && IMAGE_EXT.test(e.name))
      .sort(byName)
      .map((e) => {
        const file = path.join(folder, e.name);
        return { key: shortHash(path.relative(abs, file)), name: e.name, load: () => fs.readFile(file) };
      });

  const rootPhotos = await toPhotos(abs);
  if (rootPhotos.length) albums.push({ key: "highlights", title: ROOT_ALBUM_TITLE, photos: rootPhotos });

  for (const e of entries.filter((e) => e.isDirectory())) {
    const photos = await toPhotos(path.join(abs, e.name));
    if (photos.length) albums.push({ key: shortHash(e.name), title: cleanTitle(e.name), photos });
  }
  return albums;
}

async function driveSource(folderId, apiKey) {
  const api = "https://www.googleapis.com/drive/v3/files";

  const list = async (parentId) => {
    const files = [];
    let pageToken = "";
    do {
      const params = new URLSearchParams({
        q: `'${parentId}' in parents and trashed = false`,
        fields: "nextPageToken, files(id, name, mimeType)",
        pageSize: "1000",
        supportsAllDrives: "true",
        includeItemsFromAllDrives: "true",
        key: apiKey,
      });
      if (pageToken) params.set("pageToken", pageToken);
      const res = await fetch(`${api}?${params}`);
      if (!res.ok) throw new Error(`Drive list failed (HTTP ${res.status}). Is the folder shared as "Anyone with the link" and the API key allowed to use the Drive API?`);
      const body = await res.json();
      files.push(...body.files);
      pageToken = body.nextPageToken || "";
    } while (pageToken);
    return files.sort(byName);
  };

  const toPhotos = (files) =>
    files
      .filter((f) => f.mimeType.startsWith("image/") && IMAGE_EXT.test(f.name))
      .map((f) => ({
        key: f.id,
        name: f.name,
        driveId: f.id,
        load: async () => {
          const res = await fetch(`${api}/${f.id}?alt=media&supportsAllDrives=true&key=${encodeURIComponent(apiKey)}`);
          if (!res.ok) throw new Error(`download failed (HTTP ${res.status})`);
          return Buffer.from(await res.arrayBuffer());
        },
      }));

  const top = await list(folderId);
  const albums = [];
  const rootPhotos = toPhotos(top);
  if (rootPhotos.length) albums.push({ key: "highlights", title: ROOT_ALBUM_TITLE, photos: rootPhotos });

  for (const folder of top.filter((f) => f.mimeType === "application/vnd.google-apps.folder")) {
    const photos = toPhotos(await list(folder.id));
    if (photos.length) albums.push({ key: folder.id, title: cleanTitle(folder.name), photos });
  }
  return albums;
}

// ---------- processing ----------

async function pool(items, worker) {
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, items.length) }, async () => {
      while (next < items.length) await worker(items[next++]);
    })
  );
}

async function main() {
  let albums;
  if (localDir) {
    console.log(`Source: local folder`);
    albums = await localSource(localDir);
  } else {
    const apiKey = process.env.GOOGLE_DRIVE_API_KEY;
    const folderId = process.env.WEDDING_DRIVE_FOLDER_ID;
    if (!apiKey || !folderId) {
      console.error("Missing GOOGLE_DRIVE_API_KEY or WEDDING_DRIVE_FOLDER_ID (set them in .env.local), or pass --local <dir>.");
      process.exit(1);
    }
    console.log("Source: Google Drive");
    albums = await driveSource(folderId, apiKey);
  }

  const total = albums.reduce((n, a) => n + a.photos.length, 0);
  console.log(`Found ${albums.length} album(s), ${total} photo(s)`);
  if (total > 400) console.warn(`Warning: ${total} photos will make the repo heavy — consider curating fewer.`);

  const jobs = albums.flatMap((album) => album.photos.map((photo) => ({ album, photo })));
  const results = new Map();
  let done = 0, created = 0, failed = 0;

  await pool(jobs, async ({ album, photo }) => {
    const rel = `${album.key}/${photo.key}.webp`;
    const out = path.join(OUT_DIR, rel);
    try {
      let meta;
      try {
        meta = await sharp(out).metadata();
      } catch {
        const input = await photo.load();
        await fs.mkdir(path.dirname(out), { recursive: true });
        const info = await sharp(input)
          .rotate() // apply EXIF orientation before metadata is stripped
          .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: "inside", withoutEnlargement: true })
          .webp({ quality: QUALITY })
          .toFile(out);
        meta = info;
        created++;
      }
      results.set(rel, { src: `/wedding/${rel}`, width: meta.width, height: meta.height, ...(photo.driveId ? { driveId: photo.driveId } : {}) });
    } catch (err) {
      failed++;
      console.error(`  ✗ ${album.title} / ${photo.name}: ${err.message}`);
    }
    done++;
    if (done % 20 === 0 || done === jobs.length) console.log(`  ${done}/${jobs.length}`);
  });

  const manifest = {
    generatedAt: new Date().toISOString(),
    albums: albums
      .map((album) => ({
        slug: album.key,
        title: album.title,
        photos: album.photos.map((p) => results.get(`${album.key}/${p.key}.webp`)).filter(Boolean),
      }))
      .filter((a) => a.photos.length),
  };

  // Remove outputs that are no longer in the source.
  const keep = new Set(results.keys());
  let removed = 0;
  const walk = async (dir) => {
    for (const e of await fs.readdir(dir, { withFileTypes: true }).catch(() => [])) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) {
        await walk(full);
        if (!(await fs.readdir(full)).length) await fs.rmdir(full);
      } else if (!keep.has(path.relative(OUT_DIR, full).split(path.sep).join("/"))) {
        await fs.unlink(full);
        removed++;
      }
    }
  };
  if (!failed) await walk(OUT_DIR);

  await fs.writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
  console.log(`Done: ${created} new, ${results.size - created} unchanged, ${removed} removed, ${failed} failed.`);
  if (failed) {
    console.log("Stale files were not removed because some photos failed. Re-run to retry.");
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
