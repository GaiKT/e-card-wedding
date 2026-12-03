"use client";

import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { useState, useEffect, useCallback, useMemo } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay, EffectCoverflow } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/effect-coverflow";
import Image from "next/image";
import { preWeddingPhotos } from "@/data/pre-wedding-photos";
import { weddingAlbums } from "@/data/wedding-photos";
import { FULL_ALBUM_URL } from "@/data/site";

/** Fired by other sections (e.g. the recap) to jump to an album by its title. */
export const OPEN_ALBUM_EVENT = "gallery:open-album";

const PRE_WEDDING_KEY = "pre-wedding";
const PAGE_SIZE = 24;

type GalleryItem = {
  key: string;
  src: string;
  alt: string;
  caption?: string;
  description?: string;
  isFeature?: boolean;
  driveId?: string;
};

type Album = { key: string; title: string; items: GalleryItem[] };

const BLUR =
  "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPScxJyBoZWlnaHQ9JzEnPjxyZWN0IHdpZHRoPScxJyBoZWlnaHQ9JzEnIGZpbGw9JyNmZGU4ZWMnLz48L3N2Zz4=";

const GallerySection = () => {
  const { t } = useLanguage();
  const [ref, inView] = useInView({ threshold: 0.1, triggerOnce: true });

  const albums: Album[] = useMemo(
    () => [
      ...weddingAlbums.map((a) => ({
        key: a.slug,
        title: a.title,
        items: a.photos.map((p, i) => ({
          key: p.src,
          src: p.src,
          alt: `${a.title} ${i + 1}`,
          driveId: p.driveId,
        })),
      })),
      {
        key: PRE_WEDDING_KEY,
        title: t("gallery.preWedding"),
        items: preWeddingPhotos.map((p) => ({ ...p, key: p.src })),
      },
    ],
    [t]
  );

  const [albumKey, setAlbumKey] = useState(albums[0].key);
  const [viewMode, setViewMode] = useState<"carousel" | "grid">("carousel");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const album = albums.find((a) => a.key === albumKey) ?? albums[0];
  const items = album.items;
  const selected = selectedIndex === null ? null : items[selectedIndex];

  const selectAlbum = useCallback((key: string) => {
    setAlbumKey(key);
    setVisible(PAGE_SIZE);
  }, []);

  // Let other sections open a specific album.
  useEffect(() => {
    const onOpen = (e: Event) => {
      const title = (e as CustomEvent<string>).detail;
      const target = albums.find((a) => a.title === title);
      if (target) {
        selectAlbum(target.key);
        setViewMode("grid");
      }
    };
    window.addEventListener(OPEN_ALBUM_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_ALBUM_EVENT, onOpen);
  }, [albums, selectAlbum]);

  const closeModal = useCallback(() => setSelectedIndex(null), []);
  const step = useCallback(
    (dir: 1 | -1) =>
      setSelectedIndex((i) =>
        i === null ? i : (i + dir + items.length) % items.length
      ),
    [items.length]
  );

  useEffect(() => {
    if (selectedIndex === null) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", onKey);
    };
  }, [selectedIndex, closeModal, step]);

  const tabClass = (active: boolean) =>
    `px-4 py-2 rounded-full font-inter font-semibold text-sm md:text-base transition-all duration-300 whitespace-nowrap ${
      active
        ? "bg-gradient-to-r from-rose-400 to-pink-400 text-white shadow-lg"
        : "bg-white text-gray-600 hover:text-rose-500 border border-rose-100"
    }`;

  return (
    <section
      ref={ref}
      className="py-20 relative overflow-hidden"
      style={{
        backgroundImage: `linear-gradient(rgba(255, 250, 250, 0.95), rgba(255, 245, 245, 0.95))`,
      }}
    >
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-10"
        >
          <h2 className="font-playfair text-5xl md:text-6xl font-bold text-gray-800 mb-6">
            {t("gallery.title")}
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-rose-400 to-pink-400 mx-auto mb-6" />
          <p className="font-inter text-lg text-gray-600 max-w-2xl mx-auto">
            {t("gallery.description")}
          </p>
        </motion.div>

        {/* Album tabs */}
        {albums.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-2 mb-6 justify-start md:justify-center">
            {albums.map((a) => (
              <button
                key={a.key}
                onClick={() => selectAlbum(a.key)}
                className={tabClass(a.key === album.key)}
              >
                {a.title}{" "}
                <span className="opacity-70 text-xs">({a.items.length})</span>
              </button>
            ))}
          </div>
        )}

        {/* View toggle */}
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-lg p-2 shadow-lg border border-rose-100 flex gap-3 md:w-96 w-full">
            {(["carousel", "grid"] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-6 py-3 rounded-lg font-inter font-semibold transition-all duration-300 w-full ${
                  viewMode === mode
                    ? "bg-gradient-to-r from-rose-400 to-pink-400 text-white shadow-lg"
                    : "text-gray-600 hover:text-rose-500"
                }`}
              >
                {t(`gallery.${mode}`)}
              </button>
            ))}
          </div>
        </div>

        <div className="max-w-7xl mx-auto">
          {viewMode === "carousel" && (
            <Swiper
              key={album.key}
              modules={[Pagination, Autoplay, EffectCoverflow]}
              spaceBetween={30}
              slidesPerView={1}
              centeredSlides
              autoplay={{ delay: 4000, disableOnInteraction: false }}
              effect="coverflow"
              coverflowEffect={{
                rotate: 30,
                stretch: 0,
                depth: 100,
                modifier: 1,
                slideShadows: true,
              }}
              pagination={{ clickable: true, dynamicBullets: true }}
              breakpoints={{
                640: { slidesPerView: 2, spaceBetween: 20 },
                1024: { slidesPerView: 3, spaceBetween: 30 },
              }}
              className="pb-12"
            >
              {items.slice(0, 10).map((item, index) => (
                <SwiperSlide key={item.key}>
                  <button
                    className="group block w-full text-left"
                    onClick={() => setSelectedIndex(index)}
                  >
                    <div className="relative bg-white md:rounded-3xl shadow-xl overflow-hidden border border-rose-100">
                      <div className="relative h-[480px] md:h-[550px] overflow-hidden">
                        <Image
                          src={item.src}
                          alt={item.alt}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          priority={index === 0}
                          placeholder="blur"
                          blurDataURL={BLUR}
                        />
                        {item.description && (
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            <p className="absolute bottom-4 left-4 right-4 text-white text-sm font-inter drop-shadow-lg">
                              {item.description}
                            </p>
                          </div>
                        )}
                      </div>
                      {item.caption && (
                        <h3 className="py-2 px-3 text-center font-inter font-semibold text-gray-800">
                          {item.caption}
                        </h3>
                      )}
                    </div>
                  </button>
                </SwiperSlide>
              ))}
            </Swiper>
          )}

          {viewMode === "grid" && (
            <>
              <div className="grid-masonry grid gap-4 md:gap-6">
                {items.slice(0, visible).map((item, index) => (
                  <motion.button
                    key={item.key}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, delay: (index % PAGE_SIZE) * 0.03 }}
                    onClick={() => setSelectedIndex(index)}
                    className={`group relative bg-white rounded-2xl shadow-lg overflow-hidden border border-rose-100 min-h-[220px] md:min-h-[250px] ${
                      item.isFeature ? "col-span-2 row-span-2" : ""
                    }`}
                  >
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                      sizes={
                        item.isFeature
                          ? "(max-width: 768px) 100vw, 50vw"
                          : "(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                      }
                      placeholder="blur"
                      blurDataURL={BLUR}
                    />
                    {item.caption && (
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <p className="absolute bottom-3 left-3 right-3 text-left text-white font-inter font-semibold text-sm drop-shadow-lg">
                          {item.caption}
                        </p>
                      </div>
                    )}
                  </motion.button>
                ))}
              </div>
              {visible < items.length && (
                <div className="text-center mt-8">
                  <button
                    onClick={() => setVisible((v) => v + PAGE_SIZE)}
                    className="px-8 py-3 rounded-full border-2 border-rose-300 text-rose-600 bg-white font-inter font-semibold hover:bg-rose-50 transition-colors"
                  >
                    {t("gallery.loadMore")} ({items.length - visible})
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-center mt-16"
        >
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-8 max-w-2xl mx-auto border border-rose-100">
            <h3 className="font-playfair text-2xl md:text-3xl font-bold text-gray-800 mb-4">
              {t("gallery.capturedMemories")}
            </h3>
            <p className="font-inter text-lg text-gray-600 mb-6">
              {t("gallery.memoriesDesc")}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              {viewMode !== "grid" && (
                <button
                  onClick={() => setViewMode("grid")}
                  className="bg-gradient-to-r from-rose-400 to-pink-400 text-white px-6 py-3 rounded-full font-inter font-semibold hover:shadow-lg transition-all duration-300"
                >
                  {t("gallery.viewFull")}
                </button>
              )}
              {FULL_ALBUM_URL && (
                <a
                  href={FULL_ALBUM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 rounded-full border-2 border-rose-300 text-rose-600 bg-white font-inter font-semibold hover:bg-rose-50 transition-colors"
                >
                  📂 {t("gallery.allPhotosDrive")}
                </a>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Lightbox */}
      {selected && selectedIndex !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={closeModal}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative max-w-3xl w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <LightboxButton
              onClick={closeModal}
              className="top-4 right-4"
              label="Close"
              path="M6 18L18 6M6 6l12 12"
            />
            <LightboxButton
              onClick={() => step(-1)}
              className="left-4 top-1/2 -translate-y-1/2"
              label="Previous"
              path="M15 19l-7-7 7-7"
            />
            <LightboxButton
              onClick={() => step(1)}
              className="right-4 top-1/2 -translate-y-1/2"
              label="Next"
              path="M9 5l7 7-7 7"
            />

            <div className="flex flex-col bg-gray-900 rounded-2xl overflow-hidden shadow-2xl">
              <div className="relative h-[70vh]">
                <Image
                  src={selected.src}
                  alt={selected.alt}
                  fill
                  className="object-contain"
                  sizes="(max-width: 768px) 100vw, 768px"
                  priority
                />
              </div>
              <div className="p-5 bg-white">
                {selected.caption && (
                  <h3 className="font-playfair text-xl md:text-2xl font-bold text-gray-800 mb-1">
                    {selected.caption}
                  </h3>
                )}
                {selected.description && (
                  <p className="font-inter text-gray-600 mb-2">
                    {selected.description}
                  </p>
                )}
                <div className="flex items-center justify-between text-sm text-gray-500 gap-4">
                  <span>
                    {album.title} · {selectedIndex + 1} / {items.length}
                  </span>
                  {selected.driveId && (
                    <a
                      href={`https://drive.google.com/file/d/${selected.driveId}/view`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-rose-500 hover:underline font-semibold"
                    >
                      {t("gallery.original")} ↗
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      <style jsx global>{`
        .swiper-pagination-bullet {
          background: #f43f5e !important;
          opacity: 0.3;
        }
        .swiper-pagination-bullet-active {
          opacity: 1 !important;
          transform: scale(1.2);
        }
        .grid-masonry {
          grid-template-columns: repeat(2, 1fr);
          grid-auto-rows: minmax(200px, auto);
        }
        @media (min-width: 641px) {
          .grid-masonry {
            grid-template-columns: repeat(3, 1fr);
          }
        }
        @media (min-width: 1025px) {
          .grid-masonry {
            grid-template-columns: repeat(4, 1fr);
          }
        }
      `}</style>
    </section>
  );
};

function LightboxButton({
  onClick,
  className,
  label,
  path,
}: {
  onClick: () => void;
  className: string;
  label: string;
  path: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={`absolute z-10 bg-black/40 backdrop-blur-sm rounded-full p-3 text-white hover:bg-black/60 transition-colors ${className}`}
    >
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={path} />
      </svg>
    </button>
  );
}

export default GallerySection;
