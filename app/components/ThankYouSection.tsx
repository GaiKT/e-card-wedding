"use client";

import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { useLanguage } from "../contexts/LanguageContext";

/** Closing note on the silk backdrop (transparent background). */
const ThankYouSection = () => {
  const { t } = useLanguage();
  const [ref, inView] = useInView({ threshold: 0.2, triggerOnce: true });

  return (
    <section ref={ref} className="relative overflow-hidden py-24 md:py-32">
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }}
        transition={{ duration: 0.8 }}
        className="container relative z-10 mx-auto max-w-3xl px-4"
      >
        <div className="rounded-[2rem] bg-white/75 px-6 py-12 text-center shadow-xl shadow-rose-900/5 backdrop-blur md:px-14 md:py-16">
          <p className="font-inter text-xs font-semibold uppercase tracking-[0.3em] text-rose-500">With love</p>
          <h2 className="font-playfair mt-3 text-4xl font-bold text-stone-800 md:text-6xl">{t("thanks.title")}</h2>
          <div className="mx-auto my-6 h-px w-16 bg-rose-300" />
          <p className="font-inter whitespace-pre-line text-lg leading-relaxed text-stone-600 md:text-xl md:leading-9">
            {t("thanks.message")}
          </p>
          <p className="font-playfair mt-10 text-2xl font-semibold text-rose-500 md:text-3xl">{t("thanks.signature")}</p>
        </div>
      </motion.div>
    </section>
  );
};

export default ThankYouSection;
