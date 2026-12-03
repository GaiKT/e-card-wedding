"use client";

import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { useLanguage } from "../contexts/LanguageContext";

const ThankYouSection = () => {
  const { t } = useLanguage();
  const [ref, inView] = useInView({ threshold: 0.2, triggerOnce: true });

  return (
    <section
      ref={ref}
      className="py-24 relative overflow-hidden"
      style={{
        backgroundImage: `url('/bg/bg-1.webp')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="absolute inset-0 bg-black/40" />
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 container mx-auto px-4 max-w-3xl text-center text-white"
      >
        <div className="text-5xl mb-6">🤍</div>
        <h2 className="font-playfair text-4xl md:text-6xl font-bold mb-6 drop-shadow-lg">
          {t("thanks.title")}
        </h2>
        <div className="w-24 h-1 bg-gradient-to-r from-rose-300 to-pink-300 mx-auto mb-8" />
        <p className="font-inter text-lg md:text-xl leading-relaxed text-white/90 whitespace-pre-line drop-shadow-md">
          {t("thanks.message")}
        </p>
        <p className="font-playfair text-2xl md:text-3xl font-semibold mt-10 drop-shadow-lg">
          {t("thanks.signature")}
        </p>
      </motion.div>
    </section>
  );
};

export default ThankYouSection;
