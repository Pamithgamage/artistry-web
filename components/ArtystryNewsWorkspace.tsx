"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Film,
  Search,
  X,
} from "lucide-react";
import { NEWS_CATEGORIES, NEWS_STORIES, type NewsCategory } from "@/lib/news";

export default function ArtystryNewsWorkspace() {
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | NewsCategory
  >("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return NEWS_STORIES.filter((story) => {
      const matchesCategory =
        selectedCategory === "All" || story.category === selectedCategory;
      const matchesSearch =
        !q ||
        story.title.toLowerCase().includes(q) ||
        story.excerpt.toLowerCase().includes(q) ||
        story.category.toLowerCase().includes(q) ||
        story.status.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const activeIndex = useMemo(
    () => filteredStories.findIndex((item) => item.id === activeId),
    [filteredStories, activeId]
  );

  const activeStory = activeIndex >= 0 ? filteredStories[activeIndex] : null;

  useEffect(() => {
    if (!activeStory) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveId(null);
      if (e.key === "ArrowRight" && activeIndex < filteredStories.length - 1) {
        setActiveId(filteredStories[activeIndex + 1].id);
      }
      if (e.key === "ArrowLeft" && activeIndex > 0) {
        setActiveId(filteredStories[activeIndex - 1].id);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [activeStory, activeIndex, filteredStories]);

  const showFeatured =
    selectedCategory === "All" &&
    searchQuery.trim() === "" &&
    filteredStories.length > 0;
  const featuredStory = showFeatured ? filteredStories[0] : null;
  const gridStories = showFeatured
    ? filteredStories.slice(1)
    : filteredStories;

  return (
    <div className="relative min-h-screen bg-[#F7F6F3] text-[#111113]">
      {/* Subtle Top Black Fade behind Fixed Navbar */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-20 h-28 bg-gradient-to-b from-black/45 via-black/15 to-transparent" />

      <div className="relative z-10 max-w-6xl mx-auto px-6 md:px-10 pt-32 pb-24">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mb-10"
        >
          <p className="text-xs uppercase tracking-[0.14em] text-black/45 mb-2">
            Journal & Culture
          </p>
          <h1 className="text-3xl md:text-4xl font-medium tracking-tight text-[#111113]">
            Artystry News
          </h1>
          <p className="mt-2.5 text-sm md:text-[15px] text-black/55 max-w-xl leading-relaxed">
            Films, ongoing creative projects, visual essays, and stories from
            inside Artystry Studio.
          </p>
        </motion.div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-8 border-b border-black/10">
          <div className="flex flex-wrap items-center gap-1.5">
            {NEWS_CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#111113] text-white"
                      : "text-black/60 hover:text-black hover:bg-black/5"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-3.5 h-3.5 text-black/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search films, projects..."
              className="w-full pl-9 pr-3.5 py-2 rounded-full bg-white/75 backdrop-blur-md border border-black/10 text-xs text-[#111113] placeholder:text-black/40 focus:outline-none focus:border-black/25 transition"
            />
          </div>
        </div>

        {/* Empty State */}
        {filteredStories.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-sm text-black/55">
              No stories match your current search or category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="mt-3 text-xs font-medium text-[#111113] underline underline-offset-4 cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Featured Hero Story */}
            {featuredStory && (
              <motion.button
                type="button"
                onClick={() => setActiveId(featuredStory.id)}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="group relative w-full rounded-[28px] overflow-hidden bg-[#111113] text-left min-h-[340px] md:min-h-[400px] flex flex-col justify-end cursor-pointer shadow-[0_24px_60px_rgba(0,0,0,0.12)]"
              >
                <img
                  src={featuredStory.image}
                  alt={featuredStory.title}
                  className="absolute inset-0 w-full h-full object-cover opacity-90 transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/10" />

                <div className="relative z-10 p-6 sm:p-10 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 text-[#111113] text-[11px] font-medium">
                      <Film className="w-3 h-3" />
                      {featuredStory.category}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md text-white text-[11px]">
                      {featuredStory.status}
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-white leading-snug">
                    {featuredStory.title}
                  </h2>
                  <p className="mt-2.5 text-sm text-white/75 leading-relaxed line-clamp-2">
                    {featuredStory.excerpt}
                  </p>
                  <div className="mt-5 flex items-center gap-4 text-xs text-white/70">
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
            )}

            {/* Stories Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {gridStories.map((story, idx) => (
                <motion.button
                  key={story.id}
                  type="button"
                  onClick={() => setActiveId(story.id)}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: idx * 0.04,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="group text-left rounded-[24px] p-3.5 bg-white/75 backdrop-blur-md border border-black/[0.08] hover:bg-white hover:shadow-[0_20px_45px_rgba(0,0,0,0.07)] transition-all duration-300 flex flex-col cursor-pointer"
                >
                  <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-neutral-200 mb-4">
                    <img
                      src={story.image}
                      alt={story.title}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 text-[#111113] text-[10px] font-medium">
                      {story.status}
                    </span>
                  </div>

                  <div className="px-1.5 pb-1.5 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 text-[11px] text-black/45 mb-1.5">
                      <span className="font-medium text-neutral-600">
                        {story.category}
                      </span>
                      <span>•</span>
                      <span>{story.readTime}</span>
                    </div>

                    <h3 className="text-base font-medium tracking-tight text-neutral-900 leading-snug line-clamp-2">
                      {story.title}
                    </h3>

                    <p className="mt-2 text-xs sm:text-sm text-black/55 leading-relaxed line-clamp-2 flex-1">
                      {story.excerpt}
                    </p>

                    <div className="mt-4 pt-3 border-t border-black/[0.06] flex items-center justify-between text-[11px] text-black/45">
                      <span>{story.date}</span>
                      <span className="inline-flex items-center gap-0.5 text-neutral-800 font-medium">
                        Read
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        )}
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
              aria-labelledby="news-page-modal-title"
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

                <h2
                  id="news-page-modal-title"
                  className="text-xl sm:text-2xl font-medium tracking-tight text-[#111113] leading-snug"
                >
                  {activeStory.title}
                </h2>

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

                <div className="mt-7 pt-5 border-t border-black/10 flex items-center justify-between">
                  <span className="text-xs text-black/45">
                    Story {activeIndex + 1} of {filteredStories.length}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={activeIndex <= 0}
                      onClick={() =>
                        activeIndex > 0 &&
                        setActiveId(filteredStories[activeIndex - 1].id)
                      }
                      className="w-8 h-8 rounded-full border border-black/10 flex items-center justify-center text-black/70 hover:bg-black/5 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                      aria-label="Previous story"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={activeIndex >= filteredStories.length - 1}
                      onClick={() =>
                        activeIndex < filteredStories.length - 1 &&
                        setActiveId(filteredStories[activeIndex + 1].id)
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
    </div>
  );
}