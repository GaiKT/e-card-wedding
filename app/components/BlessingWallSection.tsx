"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import blessingsData from "@/data/blessings.json";
import SectionHeader from "./SectionHeader";

type Blessing = { id: string; name: string; message: string; createdAt: string };

// Newest first.
const blessings = [...(blessingsData as Blessing[])].sort((a, b) =>
  b.createdAt.localeCompare(a.createdAt)
);

const PAGE_SIZE = 20;
const DAY_MS = 24 * 60 * 60 * 1000;
const LONG_MESSAGE = 160;

// Pastel sticky notes that sit well on warm wood.
const NOTE_COLORS = ["#fff1a8", "#ffd6dc", "#ffe0c4", "#d8f1e1", "#dbe7ff", "#f1e1ff"];

/** Stable pseudo-random numbers per note, so the "mess" is identical on server and client. */
function seeded(id: string) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  const next = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
  return next;
}

function noteLook(id: string) {
  const rnd = seeded(id);
  return {
    color: NOTE_COLORS[Math.floor(rnd() * NOTE_COLORS.length)],
    rotate: (rnd() - 0.5) * 10, // -5° … 5°
    x: (rnd() - 0.5) * 14,
    y: (rnd() - 0.5) * 12,
    gap: 14 + Math.round(rnd() * 22),
    pin: rnd() < 0.5,
    pinX: 35 + rnd() * 30,
  };
}

// Warm wood: planks + streaky grain from an SVG turbulence filter.
const WOOD_GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='240'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.004 0.22' numOctaves='3' seed='7'/%3E%3CfeColorMatrix values='0 0 0 0 0.45 0 0 0 0 0.26 0 0 0 0 0.1 0 0 0 0.55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\")";

const BOARD_STYLE: CSSProperties = {
  backgroundColor: "#d6ab7b",
  backgroundImage: [
    "linear-gradient(180deg, rgba(255,255,255,0.10), rgba(0,0,0,0.06))",
    "repeating-linear-gradient(180deg, transparent 0 138px, rgba(92,52,22,0.35) 138px 140px)",
    WOOD_GRAIN,
  ].join(","),
  backgroundSize: "auto, auto, 600px 240px",
  boxShadow: "inset 0 2px 12px rgba(60,30,10,0.35)",
};

const FRAME_STYLE: CSSProperties = {
  background: "linear-gradient(135deg, #8a5630, #6e4223 45%, #8f5b34)",
  boxShadow: "0 30px 60px -25px rgba(70,35,15,0.55)",
};

const NOTE_SHADOW = "0 1px 1px rgba(0,0,0,0.12), 0 12px 18px -10px rgba(60,30,10,0.55)";

/** Guests' blessings as sticky notes on a wooden board (sits on the silk backdrop). */
const BlessingWallSection = () => {
  const { t, language } = useLanguage();
  const [ref, inView] = useInView({ threshold: 0.05, triggerOnce: true });
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [open, setOpen] = useState<Blessing | null>(null);
  // Picked after mount so the server render never disagrees about "today".
  const [todayPick, setTodayPick] = useState<Blessing | null>(null);
  const [shuffleOffset, setShuffleOffset] = useState(0);

  useEffect(() => {
    if (!blessings.length) return;
    const dayNumber = Math.floor((Date.now() + 7 * 60 * 60 * 1000) / DAY_MS);
    setTodayPick(blessings[(dayNumber + shuffleOffset) % blessings.length]);
  }, [shuffleOffset]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const dateFormat = useMemo(
    () =>
      new Intl.DateTimeFormat(language === "th" ? "th-TH" : "en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Bangkok",
      }),
    [language]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return blessings;
    return blessings.filter(
      (b) => b.name.toLowerCase().includes(q) || b.message.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <section ref={ref} className="relative overflow-hidden py-20 md:py-28">
      <div className="container mx-auto px-3 sm:px-4">
        <SectionHeader
          eyebrow="Blessing board"
          title={t("blessings.title")}
          description={t("blessings.description").replace("{n}", String(blessings.length))}
          inView={inView}
        />

        {/* The board */}
        <div className="mx-auto max-w-6xl rounded-[1.75rem] p-2.5 md:p-4" style={FRAME_STYLE}>
          <div className="relative overflow-hidden rounded-[1.25rem] px-3 py-8 sm:px-6 md:px-10 md:py-12" style={BOARD_STYLE}>
            {/* Top row: blessing of the day + search card */}
            <div className="mb-10 grid items-start gap-8 md:mb-14 md:grid-cols-[1.4fr_1fr]">
              {todayPick ? (
                <motion.figure
                  key={todayPick.id}
                  initial={{ opacity: 0, y: -16, rotate: -4 }}
                  animate={{ opacity: 1, y: 0, rotate: -1.5 }}
                  className="relative mx-auto w-full max-w-xl p-6 md:p-8"
                  style={{ background: "#fff1a8", boxShadow: NOTE_SHADOW }}
                >
                  <Pin x={50} />
                  <p className="font-inter text-xs font-semibold uppercase tracking-[0.25em] text-amber-700/80">
                    ✨ {t("blessings.ofTheDay")}
                  </p>
                  <blockquote className="font-inter mt-3 whitespace-pre-line text-lg leading-relaxed text-stone-800 md:text-xl">
                    {todayPick.message}
                  </blockquote>
                  <figcaption className="font-playfair mt-4 text-right text-lg font-semibold text-stone-700">
                    — {todayPick.name}
                  </figcaption>
                  <button
                    onClick={() => setShuffleOffset((n) => n + 1)}
                    className="font-inter mt-3 text-sm text-amber-800/80 underline-offset-4 hover:underline"
                  >
                    🔀 {t("blessings.another")}
                  </button>
                </motion.figure>
              ) : (
                <div />
              )}

              <div
                className="relative mx-auto w-full max-w-sm rotate-[1.5deg] bg-[#fffdf8] p-5"
                style={{ boxShadow: NOTE_SHADOW }}
              >
                <Tape x={50} />
                <label htmlFor="blessing-search" className="font-inter mb-2 block text-sm font-semibold text-stone-600">
                  🔍 {t("blessings.search")}
                </label>
                <input
                  id="blessing-search"
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setVisible(PAGE_SIZE);
                  }}
                  className="font-inter w-full border-b-2 border-dashed border-stone-300 bg-transparent py-2 text-stone-800 outline-none focus:border-rose-400"
                />
                <p className="font-inter mt-3 text-xs text-stone-400">
                  {filtered.length} / {blessings.length}
                </p>
              </div>
            </div>

            {filtered.length === 0 ? (
              <p className="font-inter py-10 text-center text-lg text-white drop-shadow">{t("blessings.noResults")}</p>
            ) : (
              <div className="columns-2 gap-4 sm:columns-3 sm:gap-6 lg:columns-4">
                {filtered.slice(0, visible).map((b, i) => {
                  const look = noteLook(b.id);
                  const long = b.message.length > LONG_MESSAGE;
                  return (
                    <motion.button
                      key={b.id}
                      onClick={() => setOpen(b)}
                      initial={{ opacity: 0, y: -18 }}
                      animate={{ opacity: 1, y: look.y }}
                      transition={{ duration: 0.4, delay: (i % PAGE_SIZE) * 0.03 }}
                      whileHover={{ rotate: 0, scale: 1.04, zIndex: 10 }}
                      className="relative mb-6 block w-full break-inside-avoid p-4 text-left sm:p-5"
                      style={{
                        background: `linear-gradient(170deg, ${look.color} 0%, ${look.color} 82%, color-mix(in srgb, ${look.color} 88%, #000) 100%)`,
                        boxShadow: NOTE_SHADOW,
                        rotate: look.rotate,
                        x: look.x,
                        marginTop: i < 4 ? 0 : look.gap - 14,
                      }}
                    >
                      {look.pin ? <Pin x={look.pinX} /> : <Tape x={look.pinX} />}
                      <p className={`font-inter whitespace-pre-line text-[15px] leading-relaxed text-stone-800 ${long ? "line-clamp-6" : ""}`}>
                        {b.message}
                      </p>
                      {long && <p className="font-inter mt-1 text-xs text-stone-500">{t("blessings.readMore")} →</p>}
                      <p className="font-playfair mt-3 text-right text-sm font-semibold text-stone-700">— {b.name}</p>
                      <p className="font-inter text-right text-[11px] text-stone-500/80">
                        {dateFormat.format(new Date(b.createdAt))}
                      </p>
                    </motion.button>
                  );
                })}
              </div>
            )}

            {visible < filtered.length && (
              <div className="mt-6 text-center">
                <button
                  onClick={() => setVisible((v) => v + PAGE_SIZE)}
                  className="font-inter rounded-full bg-[#fffdf8] px-8 py-3 font-semibold text-stone-700 shadow-lg transition hover:bg-white"
                >
                  {t("blessings.showMore")} ({filtered.length - visible})
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* A single note, enlarged */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
          >
            <motion.figure
              initial={{ scale: 0.85, rotate: -4 }}
              animate={{ scale: 1, rotate: -1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[80svh] w-full max-w-lg overflow-y-auto p-8 md:p-10"
              style={{ background: noteLook(open.id).color, boxShadow: NOTE_SHADOW }}
            >
              <Pin x={50} />
              <blockquote className="font-inter whitespace-pre-line text-lg leading-relaxed text-stone-800 md:text-xl">
                {open.message}
              </blockquote>
              <figcaption className="font-playfair mt-6 text-right text-xl font-semibold text-stone-700">
                — {open.name}
              </figcaption>
              <p className="font-inter text-right text-sm text-stone-500">{dateFormat.format(new Date(open.createdAt))}</p>
              <button
                onClick={() => setOpen(null)}
                className="font-inter mt-6 rounded-full bg-white/70 px-5 py-2 text-sm font-semibold text-stone-700 hover:bg-white"
              >
                {t("capsule.close")}
              </button>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

/** Push pin. */
function Pin({ x }: { x: number }) {
  return (
    <span
      aria-hidden
      className="absolute -top-2 h-4 w-4 -translate-x-1/2 rounded-full"
      style={{
        left: `${x}%`,
        background: "radial-gradient(circle at 35% 30%, #ff9fb0, #e11d48 60%, #9f1239)",
        boxShadow: "0 3px 4px rgba(0,0,0,0.35)",
      }}
    />
  );
}

/** Strip of washi tape. */
function Tape({ x }: { x: number }) {
  return (
    <span
      aria-hidden
      className="absolute -top-3 h-6 w-16 -translate-x-1/2 -rotate-3"
      style={{
        left: `${x}%`,
        background: "rgba(255, 250, 235, 0.75)",
        boxShadow: "0 1px 2px rgba(0,0,0,0.15)",
      }}
    />
  );
}

export default BlessingWallSection;
