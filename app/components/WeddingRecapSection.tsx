"use client";

import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import Image from "next/image";
import { useLanguage } from "../contexts/LanguageContext";
import { recapMoments, VENUE } from "@/data/recap";
import { findAlbum } from "@/data/wedding-photos";
import { OPEN_ALBUM_EVENT } from "./GallerySection";
import SectionHeader from "./SectionHeader";

const openAlbum = (title: string) => {
  window.dispatchEvent(new CustomEvent(OPEN_ALBUM_EVENT, { detail: title }));
  const el = document.querySelector("#gallery") as HTMLElement | null;
  if (el) window.scrollTo({ top: el.offsetTop - 72, behavior: "smooth" });
};

/** White section: photo-first cards, one per moment of the day. */
const WeddingRecapSection = () => {
  const { t, language } = useLanguage();
  const [ref, inView] = useInView({ threshold: 0.05, triggerOnce: true });

  return (
    <section ref={ref} className="relative overflow-hidden bg-white py-20 md:py-28">
      <div className="container mx-auto px-4">
        <SectionHeader
          eyebrow={`${VENUE[language]} · ${t("recap.date")}`}
          title={t("recap.title")}
          description={t("recap.description")}
          inView={inView}
        />

        <div className="mx-auto flex max-w-6xl flex-wrap justify-center gap-6">
          {recapMoments.map((moment, index) => {
            const album = moment.album ? findAlbum(moment.album) : undefined;
            const cover = album?.photos[0];
            const title = t(`recap.${moment.key}`);

            return (
              <motion.article
                key={moment.key}
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: (index % 3) * 0.08 }}
                className="group flex w-full flex-col overflow-hidden rounded-3xl border border-stone-100 bg-white shadow-sm transition-shadow hover:shadow-xl hover:shadow-rose-900/5 sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]"
              >
                <button
                  onClick={() => album && openAlbum(album.title)}
                  disabled={!album}
                  className="relative block aspect-[4/3] w-full overflow-hidden bg-rose-50"
                  aria-label={album ? `${t("recap.viewPhotos")} — ${title}` : title}
                >
                  {cover && (
                    <Image
                      src={cover.src}
                      alt={title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  )}
                  <span className="font-inter absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-sm font-semibold text-stone-800 shadow-sm">
                    {moment.time} {t("recap.timeSuffix")}
                  </span>
                </button>

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-playfair text-2xl font-bold text-stone-800">{title}</h3>
                  <p className="font-inter mt-3 flex-1 leading-relaxed text-stone-600">
                    {t(`recap.${moment.key}Desc`)}
                  </p>
                  {album && (
                    <button
                      onClick={() => openAlbum(album.title)}
                      className="font-inter mt-5 self-start text-sm font-semibold text-rose-500 transition hover:text-rose-600"
                    >
                      {t("recap.viewPhotos")} ({album.photos.length}) →
                    </button>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default WeddingRecapSection;
