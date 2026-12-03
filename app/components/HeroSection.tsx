"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useLanguage } from "../contexts/LanguageContext";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/pagination";

const HERO_IMAGES = [
  "/hero/wedding-hero2.webp",
  "/hero/wedding-hero1.webp",
  "/hero/wedding-hero3.webp",
  "/hero/wedding-hero4.webp",
  "/hero/wedding-hero6.webp",
  "/hero/wedding-hero5.webp",
  "/hero/wedding-hero7.webp",
];

const scrollTo = (selector: string) => {
  const el = document.querySelector(selector) as HTMLElement | null;
  if (el) window.scrollTo({ top: el.offsetTop - 72, behavior: "smooth" });
};

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: "easeOut" as const },
});

/** Sits on the silk backdrop (transparent background). */
const HeroSection = () => {
  const { t } = useLanguage();

  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden pb-16 pt-28 md:pt-24">
      <div className="container mx-auto grid items-center gap-10 px-4 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        {/* Text */}
        <div className="order-2 text-center lg:order-1 lg:text-left">
          <motion.p
            {...fadeUp(0.1)}
            className="font-inter inline-block rounded-full bg-white/70 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.3em] text-rose-500 backdrop-blur"
          >
            {t("hero.badge")}
          </motion.p>

          <motion.h1
            {...fadeUp(0.2)}
            className="font-playfair mt-6 text-5xl font-bold leading-[1.1] text-stone-800 sm:text-6xl xl:text-7xl"
          >
            {t("hero.titleLine1")}
            <span className="block text-rose-500">{t("hero.titleLine2")}</span>
          </motion.h1>

          <motion.div {...fadeUp(0.35)} className="mt-8">
            <p className="font-playfair text-2xl font-semibold text-stone-700 md:text-3xl">{t("hero.names")}</p>
            <p className="font-inter mt-2 text-stone-500">{t("hero.date")}</p>
          </motion.div>

          <motion.p
            {...fadeUp(0.45)}
            className="font-inter mx-auto mt-6 max-w-xl text-base leading-relaxed text-stone-600 md:text-lg lg:mx-0"
          >
            {t("hero.description")}
          </motion.p>

          <motion.div {...fadeUp(0.55)} className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
            <button
              onClick={() => scrollTo("#gallery")}
              className="font-inter rounded-full bg-rose-500 px-8 py-3.5 font-semibold text-white shadow-lg shadow-rose-500/20 transition hover:bg-rose-600"
            >
              {t("hero.viewPhotos")}
            </button>
            <button
              onClick={() => scrollTo("#blessings")}
              className="font-inter rounded-full border border-rose-200 bg-white/70 px-8 py-3.5 font-semibold text-rose-600 backdrop-blur transition hover:bg-white"
            >
              {t("hero.readBlessings")}
            </button>
          </motion.div>
        </div>

        {/* Photos */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
          className="order-1 mx-auto w-full max-w-[15rem] sm:max-w-sm md:max-w-md lg:order-2"
        >
          <div className="overflow-hidden rounded-[2rem] bg-white p-2 shadow-2xl shadow-rose-900/10">
            <Swiper
              modules={[Autoplay, EffectFade, Pagination]}
              effect="fade"
              fadeEffect={{ crossFade: true }}
              autoplay={{ delay: 4500, disableOnInteraction: false }}
              pagination={{ clickable: true }}
              loop
              className="hero-swiper overflow-hidden rounded-[1.6rem]"
            >
              {HERO_IMAGES.map((src, index) => (
                <SwiperSlide key={src}>
                  <div className="relative aspect-[4/5]">
                    <Image
                      src={src}
                      alt={`Gai & Donut ${index + 1}`}
                      fill
                      sizes="(max-width: 640px) 90vw, 448px"
                      className="hero-kenburns object-cover"
                      priority={index === 0}
                    />
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </motion.div>
      </div>

      <button
        onClick={() => scrollTo("#together")}
        className="font-inter absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-sm text-stone-500 transition hover:text-rose-500 md:flex"
      >
        {t("hero.exploreStory")}
        <span className="block h-8 w-px bg-current opacity-60" />
      </button>

      <style jsx global>{`
        .hero-swiper .swiper-pagination-bullet {
          background: #fff;
          opacity: 0.6;
        }
        .hero-swiper .swiper-pagination-bullet-active {
          opacity: 1;
          width: 18px;
          border-radius: 999px;
        }
        .hero-swiper .swiper-slide-active .hero-kenburns {
          animation: heroKenBurns 6s ease-out both;
        }
        @keyframes heroKenBurns {
          from { transform: scale(1.08); }
          to { transform: scale(1); }
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-swiper .swiper-slide-active .hero-kenburns { animation: none; }
        }
      `}</style>
    </section>
  );
};

export default HeroSection;
