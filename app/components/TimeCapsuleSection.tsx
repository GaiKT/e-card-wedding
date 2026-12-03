"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import type { PublicCapsuleLetter } from "@/data/time-capsule";
import SectionHeader from "./SectionHeader";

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

  useEffect(() => {
    if (!openId) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenId(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openId]);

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
    <section ref={ref} className="relative overflow-hidden bg-white py-20 md:py-28">
      <div className="container mx-auto px-4">
        <SectionHeader
          eyebrow="Letters to our future selves"
          title={t("capsule.title")}
          description={t("capsule.description")}
          inView={inView}
        />

        <div className="mx-auto grid max-w-3xl gap-10 sm:grid-cols-2">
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
                transition={{ duration: 0.6, delay: 0.1 + i * 0.1 }}
                whileHover={unlocked ? { y: -6 } : undefined}
                onClick={() => unlocked && setOpenId(letter.id)}
                disabled={!unlocked}
                className={`group text-center ${unlocked ? "cursor-pointer" : "cursor-default"}`}
              >
                <Envelope open={unlocked} />
                <h3 className="font-playfair mt-6 text-xl font-bold text-stone-800">{letter.title}</h3>
                <p className="font-inter mt-1 text-sm text-stone-500">
                  {letter.from} → {letter.to}
                </p>
                <p className={`font-inter mt-3 text-sm font-semibold ${unlocked ? "text-rose-500" : "text-stone-600"}`}>
                  {unlocked
                    ? t("capsule.tapToRead")
                    : timeReached
                      ? t("capsule.refresh")
                      : `${t("capsule.opensOn")} ${dateFormat.format(new Date(unlockMs))}`}
                </p>
                {!unlocked && !timeReached && daysLeft !== null && (
                  <p className="font-inter mt-1 text-xs text-stone-400">
                    {t("capsule.daysLeft").replace("{n}", daysLeft.toLocaleString())}
                  </p>
                )}
              </motion.button>
            );
          })}
        </div>

        <p className="font-inter mt-12 text-center text-xs text-stone-400">{t("capsule.note")}</p>
      </div>

      <AnimatePresence>
        {opened && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/55 p-4 backdrop-blur-sm"
            onClick={() => setOpenId(null)}
            role="dialog"
            aria-modal="true"
          >
            <motion.article
              initial={{ y: 40, rotate: -2, opacity: 0 }}
              animate={{ y: 0, rotate: -0.5, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[85svh] w-full max-w-xl overflow-y-auto rounded-sm px-7 py-9 shadow-2xl md:px-12 md:py-12"
              style={{
                backgroundColor: "#fffdf7",
                // Faint ruled paper.
                backgroundImage:
                  "repeating-linear-gradient(180deg, transparent 0 31px, rgba(251,113,133,0.16) 31px 32px)",
                backgroundPosition: "0 22px",
              }}
            >
              <p className="font-inter text-sm text-stone-500">
                {opened.from} → {opened.to}
              </p>
              <h3 className="font-playfair mb-6 mt-1 text-2xl font-bold text-stone-800 md:text-3xl">{opened.title}</h3>
              <p className="font-inter whitespace-pre-line text-lg leading-8 text-stone-700">{opened.body}</p>
              <button
                onClick={() => setOpenId(null)}
                className="font-inter mt-8 rounded-full bg-rose-500 px-6 py-2 font-semibold text-white shadow-lg shadow-rose-500/20 hover:bg-rose-600"
              >
                {t("capsule.close")}
              </button>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

/** CSS envelope: sealed with a wax lock, or open with the letter peeking out. */
function Envelope({ open }: { open: boolean }) {
  return (
    <div className="relative mx-auto aspect-[4/3] w-full max-w-[19rem]">
      {/* Layers back-to-front: back, open flap, letter, pocket, closed flap. */}
      <div className="absolute inset-0 rounded-lg bg-[#efd7c9] shadow-lg shadow-rose-900/10" />
      {open && (
        <div
          className="absolute inset-x-0 h-[58%]"
          style={{ top: "-58%", clipPath: "polygon(0 100%, 50% 0, 100% 100%)", background: "#ead0c1" }}
        />
      )}
      {open && (
        <div className="absolute inset-x-[10%] top-[-14%] bottom-[30%] rounded-sm bg-[#fffdf7] shadow-md transition-transform duration-500 group-hover:-translate-y-3">
          <div className="mx-[14%] mt-[16%] space-y-2">
            <div className="h-1.5 rounded bg-rose-200" />
            <div className="h-1.5 w-4/5 rounded bg-rose-100" />
            <div className="h-1.5 w-3/5 rounded bg-rose-100" />
          </div>
        </div>
      )}
      <div
        className="absolute inset-0 rounded-lg"
        style={{
          clipPath: "polygon(0 0, 50% 55%, 100% 0, 100% 100%, 0 100%)",
          background: "linear-gradient(180deg, #f8e7dd, #f1d9cb)",
        }}
      />
      {!open && (
        <div
          className="absolute inset-x-0 top-0 h-[58%]"
          style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)", background: "linear-gradient(180deg, #f6e2d7, #ecd2c4)" }}
        />
      )}
      {!open && (
        <span
          className="absolute left-1/2 top-[58%] grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-white"
          style={{
            background: "radial-gradient(circle at 35% 30%, #f9a8b8, #e11d48 60%, #9f1239)",
            boxShadow: "0 4px 10px rgba(159,18,57,0.35)",
          }}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2}>
            <rect x="5" y="11" width="14" height="9" rx="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </svg>
        </span>
      )}
    </div>
  );
}

export default TimeCapsuleSection;
