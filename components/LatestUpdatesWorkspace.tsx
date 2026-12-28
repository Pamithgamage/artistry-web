"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  X,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clock,
} from "lucide-react";
import Link from "next/link";

type UpdateCategory =
  | "All"
  | "New Feature"
  | "Design Tools"
  | "Workspace"
  | "Improvements";

interface UpdateItem {
  id: string;
  date: string;
  version: string;
  category: Exclude<UpdateCategory, "All">;
  readTime: string;
  title: string;
  summary: string;
  coverImage: string;
  content: string[];
  highlights: string[];
  ctaLabel?: string;
  ctaHref?: string;
}

const CATEGORIES: UpdateCategory[] = [
  "All",
  "New Feature",
  "Design Tools",
  "Workspace",
  "Improvements",
];

const UPDATES: UpdateItem[] = [
  {
    id: "packaging-studio-v2",
    date: "Dec 28, 2026",
    version: "v2.4",
    category: "New Feature",
    readTime: "3 min read",
    title: "Packaging Designer Studio with live dieline previews",
    summary:
      "Design box, pouch, and bottle packaging directly in your browser with real-time fold previews and print-ready exports.",
    coverImage: "/images/brand-card.jpg",
    content: [
      "The updated Packaging Designer makes it much faster to move from an idea to a print-ready layout. Choose a template, adjust artwork directly on the canvas, and preview how your design sits on real packaging structures.",
      "Every export is automatically organized inside your workspace so you can revisit revisions, pull color swatches into a Brand Kit, or share approved files with printers without digging through folders.",
    ],
    highlights: [
      "Ready-to-use templates for boxes, pouches, and labels",
      "One-click Brand Kit color syncing inside the editor",
      "Automatic logging to My Downloads when exporting",
    ],
    ctaLabel: "Open Packaging Designer",
    ctaHref: "/packaging-designer",
  },
  {
    id: "prompt-guide-launch",
    date: "Dec 22, 2026",
    version: "v2.3",
    category: "Design Tools",
    readTime: "4 min read",
    title: "Interactive Prompt Craft Guide for better AI logo concepts",
    summary:
      "A simple 5-part formula and live builder to help you turn rough brand ideas into crisp, art-directed logo prompts.",
    coverImage: "/images/hero-bg.jpg",
    content: [
      "Great AI results start with clear direction. Our new Prompt Craft Guide breaks down logo prompting into five simple elements: subject, style, mood, color palette, and composition.",
      "Use the interactive builder to assemble a clean prompt, compare weak versus strong examples side by side, and send your finished prompt straight into the Logo Designer.",
    ],
    highlights: [
      "5-part structured logo prompt formula",
      "Interactive prompt builder with one-click copy",
      "Side-by-side weak vs. strong prompt comparisons",
    ],
    ctaLabel: "Read Prompt Guide",
    ctaHref: "/prompt-guide",
  },
  {
    id: "brand-kits-sharing",
    date: "Dec 16, 2026",
    version: "v2.2",
    category: "Workspace",
    readTime: "2 min read",
    title: "Cleaner Brand Kits with per-file visibility controls",
    summary:
      "Combine assets from My Projects into organized Brand Kits and decide exactly which files stay private or public.",
    coverImage: "/images/social-card.jpg",
    content: [
      "Brand Kits now give you finer control over every logo, guideline, and packaging mockup inside a kit. You can toggle visibility per file right from the Brand Kit view or during publishing.",
      "Color swatches can also be copied in one click, making handoffs between Social Media Designer, Video Editor, and Brand Identity projects effortless.",
    ],
    highlights: [
      "Public and Private toggles for individual kit files",
      "Publish dialog with brand story and caption fields",
      "One-click hex color copying across your kits",
    ],
    ctaLabel: "Open Brand Kits",
    ctaHref: "/brand-kits",
  },
  {
    id: "unified-history-downloads",
    date: "Dec 09, 2026",
    version: "v2.1",
    category: "Workspace",
    readTime: "2 min read",
    title: "Unified AI Generation History & My Downloads tracking",
    summary:
      "Filter past generations by tool, save favorites, re-copy prompts, and keep all exported files searchable in one place.",
    coverImage: "/images/update-thumb.jpg",
    content: [
      "Every creative session produces ideas worth revisiting. AI Generation History now groups outputs by tool and lets you favorite top concepts or copy their exact prompts back into any studio.",
      "Exports now flow cleanly into My Downloads with search, sorting, rename actions, and bulk cleanup so your workspace stays uncluttered.",
    ],
    highlights: [
      "Tool-based filter tabs and Favorites view",
      "Rename, bulk delete, and re-download controls",
      "Instant prompt copy for quick iterations",
    ],
    ctaLabel: "View AI History",
    ctaHref: "/ai-generation-history",
  },
  {
    id: "video-editor-timeline",
    date: "Nov 29, 2026",
    version: "v2.0",
    category: "Improvements",
    readTime: "3 min read",
    title: "Smoother Video Editor playback and refined glass UI",
    summary:
      "Faster preview scrubbing, cleaner controls across all creative studios, and calmer typography throughout the platform.",
    coverImage: "/images/video-card.jpg",
    content: [
      "We refined playback smoothness and stripped back unnecessary interface noise across the workspace. Light alabaster surfaces and subtle glass controls keep your artwork front and center.",
      "Navigation between studios and account pages is now more responsive, with consistent active highlights and keyboard-friendly overlays.",
    ],
    highlights: [
      "Improved preview responsiveness in Video Editor",
      "Cleaner light alabaster theme across workspace pages",
      "Faster transitions and keyboard Esc support for modals",
    ],
    ctaLabel: "Open Video Editor",
    ctaHref: "/video-editor",
  },
];

export default function LatestUpdatesWorkspace() {
  const [selectedCategory, setSelectedCategory] =
    useState<UpdateCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);

  const filteredUpdates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return UPDATES.filter((item) => {
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  const activeIndex = useMemo(
    () => filteredUpdates.findIndex((item) => item.id === activeId),
    [filteredUpdates, activeId]
  );

  const activeUpdate = activeIndex >= 0 ? filteredUpdates[activeIndex] : null;

  useEffect(() => {
    if (!activeUpdate) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveId(null);
      if (e.key === "ArrowRight" && activeIndex < filteredUpdates.length - 1) {
        setActiveId(filteredUpdates[activeIndex + 1].id);
      }
      if (e.key === "ArrowLeft" && activeIndex > 0) {
        setActiveId(filteredUpdates[activeIndex - 1].id);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [activeUpdate, activeIndex, filteredUpdates]);

  return (
    <div className="relative min-h-screen bg-[#F7F6F3] text-[#111113]">
      {/* Subtle Top Black Fade behind Fixed Navbar */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-20 h-28 bg-gradient-to-b from-black/45 via-black/15 to-transparent" />

      <div className="relative z-10 max-w-4xl mx-auto px-6 md:px-10 pt-32 pb-24">
        {/* Clean Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mb-10"
        >
          <p className="text-xs uppercase tracking-[0.14em] text-black/45 mb-2">
            Changelog & News
          </p>
          <h1 className="text-3xl md:text-4xl font-medium tracking-tight text-[#111113]">
            Latest Updates
          </h1>
          <p className="mt-2.5 text-sm md:text-[15px] text-black/55 max-w-xl leading-relaxed">
            New tools, workspace improvements, and product notes from Artystry
            Studio. Select any update to read the full details.
          </p>
        </motion.div>

        {/* Minimal Filter & Search Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-black/10">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((category) => {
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

          <div className="relative w-full sm:w-56">
            <Search className="w-3.5 h-3.5 text-black/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search updates..."
              className="w-full pl-9 pr-3.5 py-2 rounded-full bg-white/75 backdrop-blur-md border border-black/10 text-xs text-[#111113] placeholder:text-black/40 focus:outline-none focus:border-black/25 transition"
            />
          </div>
        </div>

        {/* Simple Clean List Cards */}
        <div className="mt-2 divide-y divide-black/10">
          {filteredUpdates.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-sm text-black/55">
                No updates match your current filter.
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
            filteredUpdates.map((item, idx) => (
              <motion.button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.35,
                  delay: idx * 0.04,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group w-full text-left py-6 px-4 -mx-4 rounded-2xl flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-white/70 transition-colors cursor-pointer"
              >
                {/* Left Date Column */}
                <div className="sm:w-32 shrink-0 flex sm:flex-col items-center sm:items-start gap-2 sm:gap-1 pt-0.5">
                  <span className="text-xs font-medium text-black/50">
                    {item.date}
                  </span>
                  <span className="text-[11px] text-black/35">
                    {item.version}
                  </span>
                </div>

                {/* Middle Title & Summary */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="inline-block px-2 py-0.5 rounded-full bg-black/[0.05] text-[11px] font-medium text-black/65">
                      {item.category}
                    </span>
                    <span className="text-[11px] text-black/35">
                      {item.readTime}
                    </span>
                  </div>
                  <h2 className="text-base md:text-lg font-medium tracking-tight text-[#111113] group-hover:text-black transition-colors">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-black/55 leading-relaxed line-clamp-2">
                    {item.summary}
                  </p>
                </div>

                {/* Right Read Indicator */}
                <div className="shrink-0 sm:pt-6 flex items-center gap-1 text-xs font-medium text-black/45 group-hover:text-[#111113] transition-colors">
                  <span>Read</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </motion.button>
            ))
          )}
        </div>
      </div>

      {/* Reading Box (Modal) */}
      <AnimatePresence>
        {activeUpdate && (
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
              aria-labelledby="update-modal-title"
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-[28px] bg-[#FAF9F7] border border-white/60 shadow-[0_32px_90px_rgba(0,0,0,0.22)]"
            >
              {/* Top Cover Image */}
              <div className="relative h-48 sm:h-56 w-full overflow-hidden bg-[#111113]">
                <img
                  src={activeUpdate.coverImage}
                  alt={activeUpdate.title}
                  className="w-full h-full object-cover opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />

                <button
                  type="button"
                  onClick={() => setActiveId(null)}
                  aria-label="Close reader"
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/40 hover:bg-black/65 backdrop-blur-md text-white flex items-center justify-center transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="absolute bottom-4 left-6 flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-white/90 text-[#111113] text-[11px] font-medium">
                    {activeUpdate.category}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md text-white text-[11px]">
                    {activeUpdate.version}
                  </span>
                </div>
              </div>

              {/* Readable Body */}
              <div className="p-6 sm:p-8">
                <div className="flex items-center gap-3 text-xs text-black/45 mb-3">
                  <span>{activeUpdate.date}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {activeUpdate.readTime}
                  </span>
                </div>

                <h2
                  id="update-modal-title"
                  className="text-xl sm:text-2xl font-medium tracking-tight text-[#111113] leading-snug"
                >
                  {activeUpdate.title}
                </h2>

                <div className="mt-5 space-y-4 text-sm sm:text-[15px] text-black/70 leading-relaxed">
                  {activeUpdate.content.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>

                {/* Highlights */}
                {activeUpdate.highlights.length > 0 && (
                  <div className="mt-6 rounded-2xl bg-black/[0.03] border border-black/[0.06] p-4 sm:p-5">
                    <p className="text-xs font-medium uppercase tracking-[0.08em] text-black/45 mb-2.5">
                      What&apos;s Included
                    </p>
                    <ul className="space-y-2">
                      {activeUpdate.highlights.map((point, i) => (
                        <li
                          key={i}
                          className="text-sm text-black/75 flex items-start gap-2.5"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[#111113] mt-2 shrink-0" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Footer Controls: CTA + Prev/Next */}
                <div className="mt-7 pt-5 border-t border-black/10 flex flex-wrap items-center justify-between gap-3">
                  {activeUpdate.ctaHref && activeUpdate.ctaLabel ? (
                    <Link
                      href={activeUpdate.ctaHref}
                      onClick={() => setActiveId(null)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111113] text-white text-xs font-medium hover:bg-black/85 transition"
                    >
                      {activeUpdate.ctaLabel}
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <div />
                  )}

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={activeIndex <= 0}
                      onClick={() =>
                        activeIndex > 0 &&
                        setActiveId(filteredUpdates[activeIndex - 1].id)
                      }
                      className="w-8 h-8 rounded-full border border-black/10 flex items-center justify-center text-black/70 hover:bg-black/5 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                      aria-label="Previous update"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={activeIndex >= filteredUpdates.length - 1}
                      onClick={() =>
                        activeIndex < filteredUpdates.length - 1 &&
                        setActiveId(filteredUpdates[activeIndex + 1].id)
                      }
                      className="w-8 h-8 rounded-full border border-black/10 flex items-center justify-center text-black/70 hover:bg-black/5 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                      aria-label="Next update"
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