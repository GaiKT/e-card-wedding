# Gai & Donut — Wedding Memories

A static Next.js site that keeps the memories of our wedding (19 Nov 2025): a
"married for" counter, our story, a wedding-day recap, the gallery, the guests'
blessings, a time capsule and a thank-you note. No database.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
```

## Where to edit things

| What | File |
| --- | --- |
| Wedding date/time, full Google Drive album link | `data/site.ts` |
| Wedding-day recap moments (time, icon, linked album) | `data/recap.ts` |
| Time-capsule letters | `data/time-capsule.ts` |
| Pre-wedding photos and captions | `data/pre-wedding-photos.ts` (files in `public/gallery`) |
| Blessings (frozen export from the old DB) | `data/blessings.json` |
| All TH/EN text | `app/contexts/LanguageContext.tsx` |

## Wedding photos from Google Drive

Keep every photo in Drive and curate the best ~150–200 into a `highlights`
folder. Each subfolder becomes a gallery album; a leading number sets the order
and is hidden (`01 พิธีสงฆ์` → album "พิธีสงฆ์"). Name the subfolders like the
`album` values in `data/recap.ts` to give the recap cards a cover photo.

**From Drive**

1. Share the `highlights` folder as "Anyone with the link".
2. Create an API key in Google Cloud with the Drive API enabled (restrict it to the Drive API).
3. Add to `.env.local` (never commit it):
   ```
   GOOGLE_DRIVE_API_KEY=...
   WEDDING_DRIVE_FOLDER_ID=...   # the id at the end of the folder URL
   ```
4. `npm run sync-photos`

**From a local folder** (e.g. downloaded from Drive):
`npm run sync-photos -- --local "D:/wedding/highlights"`

The script writes resized WebP files (max 1600px, EXIF/GPS removed) to
`public/wedding/` and the manifest `data/wedding-photos.json`. Re-running only
processes new photos and deletes ones you removed. Commit both afterwards.

## Time capsule

Letters in `data/time-capsule.ts` are read only on the server; a locked letter's
text is left out of the page until its `unlockAt` time. The page is regenerated
hourly (`revalidate = 3600`), so letters open on their own without a redeploy.
The text is still visible to anyone who can read this repository.
