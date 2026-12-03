"use client";

import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { useEffect, useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { WEDDING_DATE_ISO } from "@/data/site";
import { anniversaryInfo, elapsedSince } from "@/lib/together";
import SectionHeader from "./SectionHeader";
import DayDots from "./DayDots";

const START_MS = Date.parse(WEDDING_DATE_ISO);

const TogetherSection = () => {
  const { t } = useLanguage();
  const [ref, inView] = useInView({ threshold: 0.2, triggerOnce: true });

  // null until mounted: the clock is client-only, so server HTML never mismatches.
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const elapsed = now === null ? null : elapsedSince(START_MS, now);
  const anniversary = now === null ? null : anniversaryInfo(START_MS, now);

  const bigUnits = [
    { label: t("together.years"), value: elapsed?.years },
    { label: t("together.months"), value: elapsed?.months },
    { label: t("together.days"), value: elapsed?.days },
  ];
  const clock = elapsed
    ? [elapsed.hours, elapsed.minutes, elapsed.seconds]
        .map((n) => n.toString().padStart(2, "0"))
        .join(":")
    : "--:--:--";

  return (
    <section ref={ref} className="relative overflow-hidden bg-white py-20 md:py-28">
      {anniversary?.isToday && <Confetti />}

      <div className="container relative z-10 mx-auto px-4">
        <SectionHeader
          eyebrow="Together since 19.11.2025"
          title={t("together.title")}
          description={t("together.description")}
          inView={inView}
        />

        {anniversary?.isToday && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto mb-12 max-w-2xl rounded-2xl bg-rose-50 px-6 py-5 text-center"
          >
            <p className="font-playfair text-2xl font-bold text-rose-600 md:text-3xl">
              🎉 {t("together.happyAnniversary").replace("{n}", String(anniversary.todayNumber))}
            </p>
          </motion.div>
        )}

        {/* One card: the running counter on top, every married day below */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="mx-auto max-w-4xl rounded-[2rem] border border-rose-100 bg-[#fffaf7] p-5 shadow-sm md:p-10"
        >
          <div className="mb-8 flex flex-col items-center gap-4 border-b border-rose-100 pb-8 md:flex-row md:items-end md:justify-between">
            <p className="flex items-baseline gap-x-3 gap-y-1 text-stone-800">
              {bigUnits.map((unit) => (
                <span key={unit.label} className="flex items-baseline gap-1.5">
                  <span className="font-playfair text-5xl font-bold tabular-nums md:text-7xl">
                    {unit.value ?? "–"}
                  </span>
                  <span className="font-inter text-base text-stone-500 md:text-lg">{unit.label}</span>
                </span>
              ))}
            </p>
            <p className="font-playfair text-2xl font-semibold tabular-nums text-rose-500 md:pb-2 md:text-3xl">
              {clock}
            </p>
          </div>

          <DayDots />
        </motion.div>

        <p className="font-inter mt-8 text-center text-sm text-stone-400">{t("together.since")}</p>
      </div>
    </section>
  );
};

const CONFETTI = ["🎉", "💖", "🎊", "💍", "🤍", "✨"];

function Confetti() {
  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {Array.from({ length: 18 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute text-2xl md:text-3xl"
          style={{ left: `${(i * 37) % 100}%` }}
          initial={{ y: "-10%", opacity: 0, rotate: 0 }}
          animate={{ y: "110vh", opacity: [0, 1, 1, 0], rotate: 360 }}
          transition={{ duration: 6 + (i % 4), delay: (i % 6) * 0.8, repeat: Infinity, ease: "linear" }}
        >
          {CONFETTI[i % CONFETTI.length]}
        </motion.div>
      ))}
    </div>
  );
}

export default TogetherSection;
