"use client";

import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import Image from "next/image";
import { useLanguage } from "../contexts/LanguageContext";
import { recapMoments, VENUE } from "@/data/recap";
import { findAlbum } from "@/data/wedding-photos";
import { OPEN_ALBUM_EVENT } from "./GallerySection";

const openAlbum = (title: string) => {
  window.dispatchEvent(new CustomEvent(OPEN_ALBUM_EVENT, { detail: title }));
  const el = document.querySelector("#gallery") as HTMLElement | null;
  if (el) window.scrollTo({ top: el.offsetTop - 80, behavior: "smooth" });
};

const WeddingRecapSection = () => {
  const { t, language } = useLanguage();
  const [ref, inView] = useInView({ threshold: 0.1, triggerOnce: true });

  return (
    <section
      ref={ref}
      className="py-20 relative overflow-hidden"
      style={{
        backgroundImage: `url('/bg/bg-2.webp')`,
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
          className="text-center mb-16"
        >
          <h2 className="font-playfair text-5xl md:text-6xl font-bold text-gray-800 mb-6">
            {t("recap.title")}
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-purple-400 to-pink-400 mx-auto mb-6" />
          <p className="font-inter text-lg text-gray-600 max-w-2xl mx-auto">
            {t("recap.description")}
          </p>
          <p className="font-inter text-sm text-gray-500 mt-4">
            📍 {VENUE[language]} · {t("recap.date")}
          </p>
        </motion.div>

        <div className="max-w-5xl mx-auto relative">
          <div className="absolute left-1/2 -translate-x-1/2 h-full w-1 bg-gradient-to-b from-purple-300 via-rose-300 to-pink-300 rounded-full hidden md:block" />

          {recapMoments.map((moment, index) => {
            const album = moment.album ? findAlbum(moment.album) : undefined;
            const cover = album?.photos[0];

            return (
              <motion.div
                key={moment.key}
                initial={{ opacity: 0, y: 50 }}
                animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className={`relative flex items-center mb-12 ${
                  index % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
                }`}
              >
                <div
                  className={`absolute left-1/2 -translate-x-1/2 w-6 h-6 rounded-full hidden md:block z-10 ${
                    moment.highlight
                      ? "bg-gradient-to-r from-purple-500 to-pink-500 shadow-lg"
                      : "bg-gradient-to-r from-purple-300 to-rose-300"
                  }`}
                />

                <div className={`w-full md:w-5/12 ${index % 2 === 0 ? "md:pr-8" : "md:pl-8"}`}>
                  <div
                    className={`rounded-3xl shadow-xl border overflow-hidden ${
                      moment.highlight
                        ? "bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200"
                        : "bg-white border-rose-100"
                    }`}
                  >
                    {cover && album && (
                      <button
                        onClick={() => openAlbum(album.title)}
                        className="relative block w-full h-56 md:h-64 group"
                        aria-label={t("recap.viewPhotos")}
                      >
                        <Image
                          src={cover.src}
                          alt={t(`recap.${moment.key}`)}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          sizes="(max-width: 768px) 100vw, 480px"
                        />
                      </button>
                    )}
                    <div className="p-6 md:p-8">
                      <div className="flex items-center justify-between mb-4">
                        <div className="bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800 px-4 py-2 rounded-full font-inter font-bold text-lg">
                          {moment.time} {t("recap.timeSuffix")}
                        </div>
                        <div className="text-4xl">{moment.icon}</div>
                      </div>
                      <h3 className="font-playfair text-2xl md:text-3xl font-bold text-gray-800 mb-3">
                        {t(`recap.${moment.key}`)}
                      </h3>
                      <p className="font-inter text-gray-600 leading-relaxed">
                        {t(`recap.${moment.key}Desc`)}
                      </p>
                      {album && (
                        <button
                          onClick={() => openAlbum(album.title)}
                          className="mt-4 font-inter font-semibold text-rose-500 hover:text-rose-600"
                        >
                          {t("recap.viewPhotos")} ({album.photos.length}) →
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="hidden md:block md:w-5/12" />
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default WeddingRecapSection;
