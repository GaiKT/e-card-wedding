"use client";

import { motion } from "framer-motion";

/** Shared section heading so every section opens the same way. */
export default function SectionHeader({
  eyebrow,
  title,
  description,
  inView,
  light = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  inView: boolean;
  /** For headers sitting on dark imagery. */
  light?: boolean;
}) {
  return (
    <motion.header
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      className="mx-auto mb-12 max-w-2xl text-center md:mb-16"
    >
      {eyebrow && (
        <p className={`font-inter mb-3 text-xs font-semibold uppercase tracking-[0.3em] ${light ? "text-rose-100" : "text-rose-500"}`}>
          {eyebrow}
        </p>
      )}
      <h2 className={`font-playfair text-4xl font-bold leading-tight md:text-5xl ${light ? "text-white" : "text-stone-800"}`}>
        {title}
      </h2>
      <div className={`mx-auto my-5 h-px w-16 ${light ? "bg-white/60" : "bg-rose-300"}`} />
      {description && (
        <p className={`font-inter text-base leading-relaxed md:text-lg ${light ? "text-white/85" : "text-stone-600"}`}>
          {description}
        </p>
      )}
    </motion.header>
  );
}
