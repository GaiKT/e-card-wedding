"use client";

import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { useEffect, useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { WEDDING_DATE_ISO } from "@/data/site";
import { anniversaryInfo, elapsedSince } from "@/lib/together";

const START_MS = Date.parse(WEDDING_DATE_ISO);

const TogetherSection = () => {
  const { t } = useLanguage();
  const [ref, inView] = useInView({ threshold: 0.3, triggerOnce: true });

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
    <section
      ref={ref}
      className="py-20 relative overflow-hidden bg-gradient-to-br from-rose-50 via-orange-50 to-pink-100 shadow-2xl shadow-black"
    >
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-20 left-20 w-16 h-16 bg-rose-300 rounded-full" />
        <div className="absolute bottom-20 right-20 w-20 h-20 bg-pink-300 rounded-full" />
      </div>

      {anniversary?.isToday && <Confetti />}

      <div className="container mx-auto px-4 relative z-30">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <h2 className="font-playfair text-5xl md:text-6xl font-bold text-gray-800 mb-6">
            {t("together.title")}
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-rose-400 to-pink-400 mx-auto mb-6" />
          <p className="font-inter text-lg text-gray-600 max-w-2xl mx-auto">
            {t("together.description")}
          </p>
        </motion.div>

        {anniversary?.isToday && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-3xl mx-auto mb-10 rounded-3xl bg-gradient-to-r from-rose-400 to-pink-400 text-white text-center p-6 md:p-8 shadow-xl"
          >
            <div className="text-5xl mb-3">🎉💍🎉</div>
            <h3 className="font-playfair text-3xl md:text-4xl font-bold">
              {t("together.happyAnniversary").replace(
                "{n}",
                String(anniversary.todayNumber)
              )}
            </h3>
          </motion.div>
        )}

        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-3 gap-4 md:gap-8">
            {bigUnits.map((unit, index) => (
              <motion.div
                key={unit.label}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={
                  inView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.5 }
                }
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-white rounded-3xl shadow-lg p-5 md:p-8 border border-rose-100 text-center"
              >
                <div className="font-playfair text-5xl md:text-7xl font-bold text-gray-800 mb-2 tabular-nums">
                  {unit.value ?? "–"}
                </div>
                <p className="font-inter text-base md:text-xl font-semibold text-gray-600 uppercase tracking-wider">
                  {unit.label}
                </p>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-6 text-center"
          >
            <span className="inline-block font-playfair text-3xl md:text-5xl font-bold text-pink-500 tabular-nums bg-white/80 rounded-2xl px-6 py-3 shadow">
              {clock}
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="mt-12 grid md:grid-cols-2 gap-6"
          >
            <div className="bg-white/90 rounded-2xl shadow-lg p-6 border border-rose-100 text-center">
              <div className="text-4xl mb-2">💞</div>
              <p className="font-inter text-gray-600">
                {t("together.totalDaysLabel")}
              </p>
              <p className="font-playfair text-3xl font-bold text-gray-800 tabular-nums">
                {elapsed ? elapsed.totalDays.toLocaleString() : "–"}{" "}
                <span className="text-xl">{t("together.daysUnit")}</span>
              </p>
            </div>
            <div className="bg-white/90 rounded-2xl shadow-lg p-6 border border-rose-100 text-center">
              <div className="text-4xl mb-2">🎂</div>
              <p className="font-inter text-gray-600">
                {anniversary
                  ? t("together.nextAnniversary").replace(
                      "{n}",
                      String(anniversary.number)
                    )
                  : " "}
              </p>
              <p className="font-playfair text-3xl font-bold text-gray-800 tabular-nums">
                {anniversary ? anniversary.daysUntil : "–"}{" "}
                <span className="text-xl">{t("together.daysUnit")}</span>
              </p>
            </div>
          </motion.div>

          <p className="mt-8 text-center font-inter text-gray-500">
            {t("together.since")}
          </p>
        </div>
      </div>
    </section>
  );
};

const CONFETTI = ["🎉", "💖", "🎊", "💍", "🤍", "✨"];

function Confetti() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
      {Array.from({ length: 18 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute text-2xl md:text-3xl"
          style={{ left: `${(i * 37) % 100}%` }}
          initial={{ y: "-10%", opacity: 0, rotate: 0 }}
          animate={{ y: "110vh", opacity: [0, 1, 1, 0], rotate: 360 }}
          transition={{
            duration: 6 + (i % 4),
            delay: (i % 6) * 0.8,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          {CONFETTI[i % CONFETTI.length]}
        </motion.div>
      ))}
    </div>
  );
}

export default TogetherSection;
