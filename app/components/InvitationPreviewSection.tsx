"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { useState } from "react";
import Image from "next/image";
import { useLanguage } from "../contexts/LanguageContext";
import SectionHeader from "./SectionHeader";

const SIDES = ["front", "back"] as const;
type Side = (typeof SIDES)[number];

/** Keepsake invitation on the silk backdrop, with the couple beside it. */
const InvitationPreviewSection = () => {
  const { t } = useLanguage();
  const [ref, inView] = useInView({ threshold: 0.15, triggerOnce: true });
  const [side, setSide] = useState<Side>("front");

  return (
    <section ref={ref} className="relative overflow-hidden pt-20 md:pt-28">
      <div className="container mx-auto px-4">
        <SectionHeader
          eyebrow="Keepsake"
          title={t("invitation.title")}
          description={t("invitation.description")}
          inView={inView}
        />

        <div className="mx-auto grid max-w-5xl items-end gap-8 md:grid-cols-[1fr_1.1fr]">
          {/* The couple, standing on the section's bottom edge */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
            transition={{ duration: 0.9, delay: 0.2 }}
            className="relative order-2 mx-auto hidden aspect-[1360/1800] w-full max-w-[22rem] md:order-1 md:block"
          >
            <Image
              src="/cutouts/couple-thai.webp"
              alt="Gai & Donut"
              fill
              sizes="352px"
              className="object-contain object-bottom drop-shadow-[0_24px_30px_rgba(120,60,40,0.18)]"
            />
          </motion.div>

          <div className="order-1 pb-20 md:order-2 md:pb-28">
            <div className="mb-6 flex justify-center">
              <div className="inline-flex rounded-full bg-white/80 p-1 shadow-sm backdrop-blur">
                {SIDES.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSide(s)}
                    className={`font-inter rounded-full px-5 py-2 text-sm font-semibold transition ${
                      side === s ? "bg-rose-500 text-white shadow" : "text-stone-600 hover:text-rose-500"
                    }`}
                  >
                    {t(`invitation.${s}`)}
                  </button>
                ))}
              </div>
            </div>

            <div className="mx-auto w-full max-w-sm" style={{ perspective: 1200 }}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={side}
                  initial={{ rotateY: -90, opacity: 0 }}
                  animate={{ rotateY: 0, opacity: 1 }}
                  exit={{ rotateY: 90, opacity: 0 }}
                  transition={{ duration: 0.35, ease: "easeInOut" }}
                  className="overflow-hidden rounded-2xl bg-white p-2 shadow-2xl shadow-rose-900/15"
                >
                  <div className="relative aspect-[708/960] overflow-hidden rounded-xl">
                    <Image
                      src={`/wedding-card/wedding-card-${side}.jpg`}
                      alt={`${t("invitation.title")} — ${t(`invitation.${side}`)}`}
                      fill
                      sizes="(max-width: 640px) 90vw, 384px"
                      className="object-cover"
                    />
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default InvitationPreviewSection;
