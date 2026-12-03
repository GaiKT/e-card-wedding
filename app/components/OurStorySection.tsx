"use client";

import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import Image from "next/image";
import { useLanguage } from "../contexts/LanguageContext";
import SectionHeader from "./SectionHeader";

const STORY = [
  { key: "firstMeet", url: "/our-story/firstchat.webp" },
  { key: "feeling", url: "/our-story/gaming.webp" },
  { key: "firstDate", url: "/our-story/firstdate.webp" },
  { key: "pet", url: "/our-story/pet.webp" },
  { key: "bigtrip", url: "/our-story/bigtrip.webp" },
  { key: "proposal", url: "/our-story/proposal.webp" },
] as const;

/** Sits on the silk backdrop (transparent background). */
const OurStorySection = () => {
  const { t } = useLanguage();
  const [ref, inView] = useInView({ threshold: 0.05, triggerOnce: true });

  return (
    <section ref={ref} className="relative py-20 md:py-28">
      <div className="container mx-auto px-4">
        <SectionHeader
          eyebrow="2016 — 2025"
          title={t("story.title")}
          description={t("story.description")}
          inView={inView}
        />

        <div className="mx-auto max-w-5xl space-y-14 md:space-y-24">
          {STORY.map((item, index) => (
            <StoryRow
              key={item.key}
              index={index}
              url={item.url}
              title={t(`story.${item.key}`)}
              date={t(`story.${item.key}Date`)}
              body={t(`story.${item.key}Desc`)}
            />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7 }}
          className="mx-auto mt-20 max-w-2xl rounded-3xl bg-white/80 p-8 text-center shadow-xl shadow-rose-900/5 backdrop-blur md:mt-28 md:p-12"
        >
          <h3 className="font-playfair text-3xl font-bold text-stone-800 md:text-4xl">{t("story.andNow")}</h3>
          <p className="font-inter mt-5 text-base leading-relaxed text-stone-600 md:text-lg">{t("story.nextChapter")}</p>
          <p className="font-playfair mt-6 text-xl font-semibold text-rose-500">{t("story.forever")}</p>
        </motion.div>
      </div>
    </section>
  );
};

function StoryRow({
  index,
  url,
  title,
  date,
  body,
}: {
  index: number;
  url: string;
  title: string;
  date: string;
  body: string;
}) {
  const flip = index % 2 === 1;
  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className={`grid items-center gap-6 md:grid-cols-2 md:gap-12 ${flip ? "md:[&>*:first-child]:order-2" : ""}`}
    >
      <div className={`mx-auto w-full max-w-sm md:max-w-none ${flip ? "md:rotate-[1.5deg]" : "md:-rotate-[1.5deg]"}`}>
        <div className="overflow-hidden rounded-[1.75rem] bg-white p-2 shadow-xl shadow-rose-900/10">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[1.4rem]">
            <Image
              src={url}
              alt={title}
              fill
              sizes="(max-width: 768px) 90vw, 460px"
              className="object-cover"
              unoptimized={url.endsWith("proposal.webp")} // keep the animation
            />
          </div>
        </div>
      </div>

      <div className="rounded-3xl bg-white/75 p-6 shadow-lg shadow-rose-900/5 backdrop-blur md:p-8">
        <p className="font-inter text-sm font-semibold uppercase tracking-[0.2em] text-rose-500">{date}</p>
        <h3 className="font-playfair mt-2 text-2xl font-bold text-stone-800 md:text-3xl">{title}</h3>
        <p className="font-inter mt-4 text-base leading-relaxed text-stone-600 md:text-[1.05rem] md:leading-8">{body}</p>
      </div>
    </motion.article>
  );
}

export default OurStorySection;
