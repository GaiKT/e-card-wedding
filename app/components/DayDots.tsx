"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useInView } from "react-intersection-observer";
import { WEDDING_DATE_ISO, BANGKOK_OFFSET_MS } from "@/data/site";
import { useLanguage } from "../contexts/LanguageContext";
import { useReducedMotion } from "../hooks/useReducedMotion";

/**
 * One dot per day we've been married, laid out like a year calendar
 * (53 weeks × 7 days per marriage year; 27 × 14 on narrow screens so the
 * dots stay visible). Dots fill in once when the grid
 * scrolls into view and always finish on today. The legend doubles as the
 * stats: coloured dots = days so far, faint dots = days to the next anniversary.
 */

const DAY = 86_400_000;
const START_MS = Date.parse(WEDDING_DATE_ISO);
const FILL_MS = 2200;
const STOPS = ["#a2480a", "#cf6c4d", "#ec9462", "#fb7185", "#e5566f"];
const FAINT = "rgba(231,206,198,0.55)";

const bangkokDay = (ms: number) => Math.floor((ms + BANGKOK_OFFSET_MS) / DAY);

type YearBlock = { start: number; length: number };

/** One block per marriage year, sized by the real days between anniversaries. */
function yearBlocks(todayIndex: number): YearBlock[] {
  const s = new Date(START_MS + BANGKOK_OFFSET_MS);
  const day0 = bangkokDay(START_MS);
  const anniv = (n: number) =>
    Math.floor(Date.UTC(s.getUTCFullYear() + n, s.getUTCMonth(), s.getUTCDate()) / DAY) - day0;
  const blocks: YearBlock[] = [];
  for (let n = 0; anniv(n) <= todayIndex; n++) {
    blocks.push({ start: anniv(n), length: anniv(n + 1) - anniv(n) });
  }
  return blocks;
}

function colorAt(t: number) {
  const x = Math.min(0.9999, Math.max(0, t)) * (STOPS.length - 1);
  const i = Math.floor(x);
  const a = parseInt(STOPS[i].slice(1), 16);
  const b = parseInt(STOPS[i + 1].slice(1), 16);
  const k = x - i;
  const ch = (s: number) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * k);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export default function DayDots() {
  const { t } = useLanguage();
  const reduced = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const passedRef = useRef<HTMLSpanElement>(null);
  const progress = useRef(0);
  const [todayIndex, setTodayIndex] = useState<number | null>(null);
  const { ref: viewRef, inView } = useInView({ threshold: 0.3, triggerOnce: true });

  useEffect(() => {
    setTodayIndex(bangkokDay(Date.now()) - bangkokDay(START_MS));
  }, []);

  const blocks = useMemo(() => (todayIndex === null ? [] : yearBlocks(todayIndex)), [todayIndex]);
  const last = blocks[blocks.length - 1];
  const daysUntilNext = last && todayIndex !== null ? last.start + last.length - todayIndex : null;
  const nextNumber = blocks.length;

  const yearLabel = t("together.yearLabel");
  const draw = useRef<() => void>(() => {});

  useEffect(() => {
    const cv = canvas.current;
    if (!cv || todayIndex === null) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    draw.current = () => {
      const width = cv.clientWidth;
      // Narrow screens: two weeks per column so dots stay big enough to see.
      const rows = width < 560 ? 14 : 7;
      const cols = Math.ceil(366 / rows);
      const cell = width / cols;
      const labelH = Math.max(22, Math.min(30, cell * 3.2));
      const gap = Math.max(14, Math.min(26, cell * 2.2));
      const blockH = labelH + cell * rows + gap;
      const height = blocks.length * blockH - gap;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (cv.width !== Math.round(width * dpr) || cv.height !== Math.round(height * dpr)) {
        cv.width = Math.round(width * dpr);
        cv.height = Math.round(height * dpr);
        cv.style.height = `${height}px`;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const filled = Math.round(progress.current * todayIndex);
      if (passedRef.current) passedRef.current.textContent = filled.toLocaleString();

      const r = cell * 0.32;
      const family = getComputedStyle(cv).fontFamily;
      ctx.textBaseline = "top";

      blocks.forEach((block, b) => {
        const top = b * blockH;
        const done = Math.max(0, Math.min(block.length, filled - block.start));
        ctx.font = `600 ${Math.max(13, Math.min(15, cell * 1.7))}px ${family}`;
        ctx.fillStyle = "#57534e";
        const label = yearLabel.replace("{n}", String(b + 1));
        ctx.fillText(label, 0, top);
        ctx.font = `${Math.max(12, Math.min(14, cell * 1.5))}px ${family}`;
        ctx.fillStyle = "#a8a29e";
        ctx.fillText(`${done}/${block.length}`, ctx.measureText(label).width + 26, top + 1);

        for (let d = 0; d < block.length; d++) {
          const index = block.start + d;
          const cx = Math.floor(d / rows) * cell + cell / 2;
          const cy = top + labelH + (d % rows) * cell + cell / 2;

          ctx.beginPath();
          if (index <= filled) {
            ctx.fillStyle = colorAt(index / Math.max(1, todayIndex));
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
          } else {
            ctx.fillStyle = FAINT;
            ctx.arc(cx, cy, r * 0.7, 0, Math.PI * 2);
          }
          ctx.fill();

          const isAnniversary = d === 0;
          const isToday = index === todayIndex && filled >= todayIndex;
          if (isAnniversary || isToday) {
            ctx.beginPath();
            ctx.strokeStyle = isToday ? "#e11d48" : "#a2480a";
            ctx.lineWidth = Math.max(1, cell * 0.1);
            ctx.arc(cx, cy, cell * 0.48, 0, Math.PI * 2); // stays inside its cell
            ctx.stroke();
          }
        }
      });
    };

    draw.current();
    const ro = new ResizeObserver(() => draw.current());
    ro.observe(cv);
    return () => ro.disconnect();
  }, [blocks, todayIndex, yearLabel]);

  // Fill once when visible; always finish exactly on today.
  useEffect(() => {
    if (todayIndex === null || !inView) return;
    if (reduced) {
      progress.current = 1;
      draw.current();
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / FILL_MS);
      progress.current = easeOut(k);
      draw.current();
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduced, todayIndex]);

  return (
    <div ref={viewRef} className="w-full">
      <canvas
        ref={canvas}
        className="block w-full font-inter"
        role="img"
        aria-label={t("together.dotsAria").replace("{n}", String(todayIndex ?? ""))}
      />

      {/* Legend = stats */}
      <div className="font-inter mt-6 grid gap-3 text-stone-600 sm:grid-cols-2">
        <p className="flex items-center gap-3">
          <span
            className="inline-block h-3.5 w-3.5 shrink-0 rounded-full"
            style={{ background: `linear-gradient(135deg, ${STOPS[0]}, ${STOPS[4]})` }}
          />
          <span>
            <strong ref={passedRef} className="font-playfair text-xl font-bold tabular-nums text-stone-800">
              0
            </strong>{" "}
            {t("together.passedSuffix")}
          </span>
        </p>
        <p className="flex items-center gap-3 sm:justify-end">
          <span className="inline-block h-3 w-3 shrink-0 rounded-full" style={{ background: FAINT }} />
          <span>
            {daysUntilNext === null
              ? ""
              : t("together.untilNext")
                  .replace("{n}", daysUntilNext.toLocaleString())
                  .replace("{k}", String(nextNumber))}
          </span>
        </p>
      </div>
      <div className="font-inter mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-stone-400">
        <span>{t("together.dotsLegend")}</span>
        <Ring color="#a2480a" label={t("together.dotsAnniversary")} />
        <Ring color="#e11d48" label={t("together.dotsToday")} />
      </div>
    </div>
  );
}

function Ring({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className="inline-block h-3 w-3 rounded-full border-2" style={{ borderColor: color }} />
      {label}
    </span>
  );
}
