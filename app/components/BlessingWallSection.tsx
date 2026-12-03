"use client";

import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import blessingsData from "@/data/blessings.json";

type Blessing = { id: string; name: string; message: string; createdAt: string };

// Newest first.
const blessings = [...(blessingsData as Blessing[])].sort((a, b) =>
  b.createdAt.localeCompare(a.createdAt)
);

const PAGE_SIZE = 18;
const DAY_MS = 24 * 60 * 60 * 1000;
const CARD_TINTS = [
  "bg-white",
  "bg-rose-50",
  "bg-pink-50",
  "bg-orange-50",
  "bg-amber-50",
];

const BlessingWallSection = () => {
  const { t, language } = useLanguage();
  const [ref, inView] = useInView({ threshold: 0.1, triggerOnce: true });
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(PAGE_SIZE);
  // Picked after mount so the server render never disagrees about "today".
  const [todayPick, setTodayPick] = useState<Blessing | null>(null);
  const [shuffleOffset, setShuffleOffset] = useState(0);

  useEffect(() => {
    if (!blessings.length) return;
    const dayNumber = Math.floor((Date.now() + 7 * 60 * 60 * 1000) / DAY_MS);
    setTodayPick(blessings[(dayNumber + shuffleOffset) % blessings.length]);
  }, [shuffleOffset]);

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
      (b) =>
        b.name.toLowerCase().includes(q) || b.message.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <section
      ref={ref}
      className="py-20 relative overflow-hidden"
      style={{
        backgroundImage: `url('/bg/bg-cloud.webp')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
      }}
    >
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <h2 className="font-playfair text-5xl md:text-6xl font-bold text-gray-800 mb-6">
            {t("blessings.title")}
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-rose-400 to-pink-400 mx-auto mb-6" />
          <p className="font-inter text-lg text-gray-600 max-w-2xl mx-auto">
            {t("blessings.description").replace("{n}", String(blessings.length))}
          </p>
        </motion.div>

        {/* Blessing of the day */}
        {todayPick && (
          <motion.div
            key={todayPick.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl mx-auto mb-12 bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-rose-100 text-center"
          >
            <p className="font-inter text-sm font-semibold text-rose-500 uppercase tracking-widest mb-4">
              ✨ {t("blessings.ofTheDay")}
            </p>
            <p className="font-inter text-xl md:text-2xl text-gray-700 leading-relaxed whitespace-pre-line mb-4">
              “{todayPick.message}”
            </p>
            <p className="font-playfair text-lg font-bold text-gray-800">
              — {todayPick.name}
            </p>
            <button
              onClick={() => setShuffleOffset((n) => n + 1)}
              className="mt-4 text-sm font-inter text-rose-500 hover:text-rose-600"
            >
              🔀 {t("blessings.another")}
            </button>
          </motion.div>
        )}

        {/* Search */}
        <div className="max-w-md mx-auto mb-8">
          <label htmlFor="blessing-search" className="sr-only">
            {t("blessings.search")}
          </label>
          <input
            id="blessing-search"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisible(PAGE_SIZE);
            }}
            placeholder={`🔍 ${t("blessings.search")}`}
            className="w-full px-5 py-3 rounded-full border border-rose-200 bg-white/90 font-inter focus:outline-none focus:ring-2 focus:ring-rose-300"
          />
        </div>

        {filtered.length === 0 ? (
          <p className="text-center font-inter text-gray-500">
            {t("blessings.noResults")}
          </p>
        ) : (
          <div className="max-w-6xl mx-auto columns-1 sm:columns-2 lg:columns-3 gap-5">
            {filtered.slice(0, visible).map((b, i) => (
              <motion.figure
                key={b.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: (i % PAGE_SIZE) * 0.03 }}
                className={`break-inside-avoid mb-5 rounded-2xl shadow-lg border border-rose-100 p-6 ${
                  CARD_TINTS[i % CARD_TINTS.length]
                }`}
              >
                <blockquote className="font-inter text-gray-700 leading-relaxed whitespace-pre-line">
                  {b.message}
                </blockquote>
                <figcaption className="mt-4 flex items-center justify-between gap-3">
                  <span className="font-playfair font-bold text-gray-800">
                    💌 {b.name}
                  </span>
                  <span className="font-inter text-xs text-gray-400 shrink-0">
                    {dateFormat.format(new Date(b.createdAt))}
                  </span>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        )}

        {visible < filtered.length && (
          <div className="text-center mt-8">
            <button
              onClick={() => setVisible((v) => v + PAGE_SIZE)}
              className="px-8 py-3 rounded-full border-2 border-rose-300 text-rose-600 bg-white font-inter font-semibold hover:bg-rose-50 transition-colors"
            >
              {t("blessings.showMore")} ({filtered.length - visible})
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default BlessingWallSection;
