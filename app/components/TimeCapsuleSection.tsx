"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import type { PublicCapsuleLetter } from "@/data/time-capsule";

const DAY_MS = 24 * 60 * 60 * 1000;

const TimeCapsuleSection = ({ letters }: { letters: PublicCapsuleLetter[] }) => {
  const { t, language } = useLanguage();
  const [ref, inView] = useInView({ threshold: 0.1, triggerOnce: true });
  const [now, setNow] = useState<number | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);

  const dateFormat = useMemo(
    () =>
      new Intl.DateTimeFormat(language === "th" ? "th-TH" : "en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Bangkok",
      }),
    [language]
  );

  const opened = letters.find((l) => l.id === openId && l.body !== null);

  if (!letters.length) return null;

  return (
    <section
      ref={ref}
      className="py-20 relative overflow-hidden bg-gradient-to-br from-amber-50 via-rose-50 to-pink-100"
    >
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <h2 className="font-playfair text-5xl md:text-6xl font-bold text-gray-800 mb-6">
            {t("capsule.title")}
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-amber-400 to-pink-400 mx-auto mb-6" />
          <p className="font-inter text-lg text-gray-600 max-w-2xl mx-auto">
            {t("capsule.description")}
          </p>
        </motion.div>

        <div className="max-w-5xl mx-auto grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {letters.map((letter, i) => {
            const unlockMs = Date.parse(letter.unlockAt);
            const unlocked = letter.body !== null;
            const timeReached = now !== null && now >= unlockMs;
            const daysLeft =
              now === null ? null : Math.max(0, Math.ceil((unlockMs - now) / DAY_MS));

            return (
              <motion.button
                key={letter.id}
                initial={{ opacity: 0, y: 30 }}
                animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={unlocked ? { y: -6 } : undefined}
                onClick={() => unlocked && setOpenId(letter.id)}
                disabled={!unlocked}
                className={`relative text-left rounded-3xl p-6 border shadow-lg transition-colors ${
                  unlocked
                    ? "bg-white border-rose-200 cursor-pointer hover:border-rose-300"
                    : "bg-white/60 border-amber-100 cursor-default"
                }`}
              >
                <div className="text-5xl mb-4">{unlocked ? "💌" : "🔒"}</div>
                <h3 className="font-playfair text-xl font-bold text-gray-800 mb-1">
                  {letter.title}
                </h3>
                <p className="font-inter text-sm text-gray-500 mb-4">
                  {letter.from} → {letter.to}
                </p>
                <p className="font-inter text-sm font-semibold text-amber-700">
                  {unlocked
                    ? t("capsule.tapToRead")
                    : timeReached
                      ? t("capsule.refresh")
                      : `${t("capsule.opensOn")} ${dateFormat.format(new Date(unlockMs))}`}
                </p>
                {!unlocked && !timeReached && daysLeft !== null && (
                  <p className="font-inter text-xs text-gray-400 mt-1">
                    {t("capsule.daysLeft").replace("{n}", daysLeft.toLocaleString())}
                  </p>
                )}
              </motion.button>
            );
          })}
        </div>

        <p className="text-center font-inter text-xs text-gray-400 mt-8">
          {t("capsule.note")}
        </p>
      </div>

      <AnimatePresence>
        {opened && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setOpenId(null)}
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-amber-50 rounded-3xl shadow-2xl max-w-xl w-full max-h-[85vh] overflow-y-auto p-8 border border-amber-200"
            >
              <p className="font-inter text-sm text-gray-500 mb-2">
                {opened.from} → {opened.to}
              </p>
              <h3 className="font-playfair text-3xl font-bold text-gray-800 mb-6">
                {opened.title}
              </h3>
              <p className="font-inter text-lg text-gray-700 leading-relaxed whitespace-pre-line">
                {opened.body}
              </p>
              <button
                onClick={() => setOpenId(null)}
                className="mt-8 px-6 py-2 rounded-full bg-gradient-to-r from-rose-400 to-pink-400 text-white font-inter font-semibold"
              >
                {t("capsule.close")}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default TimeCapsuleSection;
