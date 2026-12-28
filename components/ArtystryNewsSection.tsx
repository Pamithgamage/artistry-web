"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Film,
  X,
} from "lucide-react";
import Link from "next/link";
import { NEWS_STORIES } from "@/lib/news";

const HOME_STORIES = NEWS_STORIES.slice(0, 4);

export default function ArtystryNewsSection() {
  const [activeId, setActiveId] = useState<string | null>(null);

  const activeIndex = HOME_STORIES.findIndex((item) => item.id === activeId);
  const activeStory = activeIndex >= 0 ? HOME_STORIES[activeIndex] : null;

  useEffect(() => {
    if (!activeStory) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveId(null);
      if (e.key === "ArrowRight" && activeIndex < HOME_STORIES.length - 1) {
        setActiveId(HOME_STORIES[activeIndex + 1].id);
      }
      if (e.key === "ArrowLeft" && activeIndex > 0) {
        setActiveId(HOME_STORIES[activeIndex - 1].id);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [activeStory, activeIndex]);

  const featuredStory = HOME_STORIES[0];
  const secondaryStories = HOME_STORIES.slice(1);

  return (
    <section
      id="artystry-news"
      className="max-w-7xl mx-auto px-6 md:px-10 py-16"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 border-t border-black/10 pt-14">
        <div>
          <p className="text-xs text-neutral-500 font-medium tracking-wide mb-1">
            Journal & Culture
          </p>
          <h2 className="text-2xl md:text-3xl font-medium tracking-tight text-neutral-900">
            Artystry News
          </h2>
          <p className="mt-2 text-sm text-black/55 max-w-lg leading-relaxed">
            New film releases, ongoing studio projects, and creative stories to
            read, watch, and enjoy.
          </p>
        </div>

        <Link
          href="/news"
          className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-medium text-neutral-800 border border-black/10 glass-card hover:bg-neutral-900 hover:text-white transition-all duration-300 w-fit"
        >
          <span>More News</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Editorial Grid: 1 Featured + 3 Compact Readable Stories */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Featured Story */}
        <motion.button
          type="button"
          onClick={() => setActiveId(featuredStory.id)}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7 group relative rounded-[28px] overflow-hidden bg-[#111113] text-left min-h-[380px] lg:min-h-[460px] flex flex-col justify-end cursor-pointer shadow-[0_24px_60px_rgba(0,0,0,0.12)]"
        >
          <img
            src={featuredStory.image}
            alt={featuredStory.title}
            className="absolute inset-0 w-full h-full object-cover opacity-90 transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/10" />

          <div className="relative z-10 p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 text-[#111113] text-[11px] font-medium">
                <Film className="w-3 h-3" />
                {featuredStory.category}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md text-white text-[11px]">
                {featuredStory.status}
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl md:text-[26px] font-medium tracking-tight text-white leading-snug max-w-xl">
              {featuredStory.title}
            </h3>
            <p className="mt-2.5 text-sm text-white/75 leading-relaxed max-w-lg line-clamp-2">
              {featuredStory.excerpt}
            </p>

            <div className="mt-5 flex items-center justify-between text-xs text-white/70">
              <span>
                {featuredStory.date} · {featuredStory.readTime}
              </span>
              <span className="inline-flex items-center gap-1 text-white font-medium">
                Read story
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </div>
        </motion.button>

        {/* Secondary Stories Column */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          {secondaryStories.map((story, idx) => (
            <motion.button
              key={story.id}
              type="button"
              onClick={() => setActiveId(story.id)}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{
                duration: 0.45,
                delay: idx * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group flex-1 text-left rounded-[22px] p-3.5 bg-white/70 backdrop-blur-md border border-black/[0.08] hover:bg-white hover:shadow-[0_18px_40px_rgba(0,0,0,0.06)] transition-all duration-300 flex items-center gap-4 cursor-pointer"
            >
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-neutral-200 shrink-0">
                <img
                  src={story.image}
                  alt={story.title}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>

              <div className="flex-1 min-w-0 pr-1">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-[11px] font-medium text-neutral-600">
                    {story.category}
                  </span>
                  <span className="w-1 h-1 rounded-full bg-black/20" />
                  <span className="text-[11px] text-black/45">
                    {story.status}
                  </span>
                </div>

                <h3 className="text-sm sm:text-[15px] font-medium tracking-tight text-neutral-900 leading-snug line-clamp-2">
                  {story.title}
                </h3>

                <div className="mt-2.5 flex items-center justify-between text-[11px] text-black/45">
                  <span>{story.date}</span>
                  <span className="inline-flex items-center gap-0.5 text-neutral-700 font-medium opacity-75 group-hover:opacity-100 transition-opacity">
                    Read
                    <ArrowUpRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Story Reading Box (Modal) */}
      <AnimatePresence>
        {activeStory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActiveId(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/45 backdrop-blur-sm"
          >
            <motion.article
              role="dialog"
              aria-modal="true"
              aria-labelledby="news-modal-title"
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-[28px] bg-[#FAF9F7] border border-white/60 shadow-[0_32px_90px_rgba(0,0,0,0.22)]"
            >
              <div className="relative h-56 sm:h-64 w-full overflow-hidden bg-[#111113]">
                <img
                  src={activeStory.image}
                  alt={activeStory.title}
                  className="w-full h-full object-cover opacity-95"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />

                <button
                  type="button"
                  onClick={() => setActiveId(null)}
                  aria-label="Close story"
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/40 hover:bg-black/65 backdrop-blur-md text-white flex items-center justify-center transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="absolute bottom-4 left-6 flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-white/90 text-[#111113] text-[11px] font-medium">
                    {activeStory.category}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md text-white text-[11px]">
                    {activeStory.status}
                  </span>
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <div className="flex items-center gap-3 text-xs text-black/45 mb-3">
                  <span>{activeStory.date}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {activeStory.readTime}
                  </span>
                </div>

                <h3
                  id="news-modal-title"
                  className="text-xl sm:text-2xl font-medium tracking-tight text-[#111113] leading-snug"
                >
                  {activeStory.title}
                </h3>

                <div className="mt-5 space-y-4 text-sm sm:text-[15px] text-black/75 leading-relaxed">
                  {activeStory.paragraphs.map((text, idx) => (
                    <p key={idx}>{text}</p>
                  ))}
                </div>

                {activeStory.details.length > 0 && (
                  <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3 rounded-2xl bg-black/[0.03] border border-black/[0.06] p-4">
                    {activeStory.details.map((detail) => (
                      <div key={detail.label}>
                        <p className="text-[11px] uppercase tracking-[0.06em] text-black/40">
                          {detail.label}
                        </p>
                        <p className="mt-0.5 text-xs sm:text-sm font-medium text-[#111113]">
                          {detail.value}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-7 pt-5 border-t border-black/10 flex flex-wrap items-center justify-between gap-3">
                  <Link
                    href="/news"
                    onClick={() => setActiveId(null)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#111113] hover:underline underline-offset-4"
                  >
                    Browse all news
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={activeIndex <= 0}
                      onClick={() =>
                        activeIndex > 0 &&
                        setActiveId(HOME_STORIES[activeIndex - 1].id)
                      }
                      className="w-8 h-8 rounded-full border border-black/10 flex items-center justify-center text-black/70 hover:bg-black/5 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                      aria-label="Previous story"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={activeIndex >= HOME_STORIES.length - 1}
                      onClick={() =>
                        activeIndex < HOME_STORIES.length - 1 &&
                        setActiveId(HOME_STORIES[activeIndex + 1].id)
                      }
                      className="w-8 h-8 rounded-full border border-black/10 flex items-center justify-center text-black/70 hover:bg-black/5 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                      aria-label="Next story"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}