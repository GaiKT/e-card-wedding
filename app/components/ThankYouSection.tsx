"use client";

import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import Image from "next/image";
import { useLanguage } from "../contexts/LanguageContext";

/** Closing note on the silk backdrop, beside a printed photo of the couple in white. */
const ThankYouSection = () => {
  const { t } = useLanguage();
  const [ref, inView] = useInView({ threshold: 0.2, triggerOnce: true });

  return (
    <section ref={ref} className="relative overflow-hidden py-24 md:py-32">
      <div className="container relative z-10 mx-auto grid max-w-5xl items-center gap-12 px-4 md:grid-cols-[1.2fr_1fr] md:gap-10">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }}
          transition={{ duration: 0.8 }}
          className="rounded-[2rem] bg-white/75 px-6 py-12 text-center shadow-xl shadow-rose-900/5 backdrop-blur md:px-12 md:py-16"
        >
          <p className="font-inter text-xs font-semibold uppercase tracking-[0.3em] text-rose-500">With love</p>
          <h2 className="font-playfair mt-3 text-4xl font-bold text-stone-800 md:text-6xl">{t("thanks.title")}</h2>
          <div className="mx-auto my-6 h-px w-16 bg-rose-300" />
          <p className="font-inter whitespace-pre-line text-lg leading-relaxed text-stone-600 md:text-xl md:leading-9">
            {t("thanks.message")}
          </p>
          <p className="font-playfair mt-10 text-2xl font-semibold text-rose-500 md:text-3xl">{t("thanks.signature")}</p>
        </motion.div>

        {/* Printed-photo look: white border, deeper bottom margin, a slight tilt */}
        <motion.figure
          initial={{ opacity: 0, y: 40, rotate: 0 }}
          animate={inView ? { opacity: 1, y: 0, rotate: 2.5 } : { opacity: 0, y: 40, rotate: 0 }}
          transition={{ duration: 0.9, delay: 0.2, ease: "easeOut" }}
          whileHover={{ rotate: 0, scale: 1.02 }}
          className="relative mx-auto w-full max-w-[19rem] bg-white p-3 pb-14 shadow-2xl shadow-rose-900/15 md:max-w-[22rem]"
        >
          <div className="relative aspect-[1200/1646] overflow-hidden">
            <Image
              src="/cutouts/couple-white-photo.webp"
              alt="Gai & Donut — 19 November 2025"
              fill
              sizes="(max-width: 768px) 304px, 352px"
              className="object-cover"
            />
          </div>
          <figcaption className="font-playfair absolute inset-x-0 bottom-4 text-center text-lg text-stone-600">
            19 · 11 · 2025 🤍
          </figcaption>
        </motion.figure>
      </div>
    </section>
  );
};

export default ThankYouSection;
