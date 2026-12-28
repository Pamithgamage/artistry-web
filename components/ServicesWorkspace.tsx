"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowUpRight,
  Box,
  FileText,
  FolderKanban,
  Layers,
  Palette,
  Share2,
  Sparkles,
  Wand2,
} from "lucide-react";

type ServiceFilter = "All" | "Branding" | "Content" | "Print & Docs";

interface ServiceItem {
  id: string;
  title: string;
  tagline: string;
  category: Exclude<ServiceFilter, "All">;
  href: string;
  ctaLabel: string;
  image: string;
  icon: React.ComponentType<{ className?: string }>;
  features: string[];
  badge?: string;
}

const FILTERS: ServiceFilter[] = [
  "All",
  "Branding",
  "Content",
  "Print & Docs",
];

const SERVICES: ServiceItem[] = [
  {
    id: "logo-designer",
    title: "Logo Designer",
    tagline:
      "Generate crisp, art-directed logo concepts from a simple prompt and refine every detail inside the studio.",
    category: "Branding",
    href: "/logo-designer",
    ctaLabel: "Open Logo Designer",
    image: "/images/hero-bg.jpg",
    icon: Sparkles,
    badge: "Popular",
    features: ["Prompt-to-logo concepts", "Refinement studio", "High-res exports"],
  },
  {
    id: "brand-identity",
    title: "Brand Identity Designer",
    tagline:
      "Build complete visual identity systems with curated typography, color palettes, and brand guideline layouts.",
    category: "Branding",
    href: "/brand-identity-designer",
    ctaLabel: "Open Brand Identity",
    image: "/images/brand-card.jpg",
    icon: Palette,
    features: ["Color & type systems", "Brand mockups", "Syncs with Brand Kits"],
  },
  {
    id: "social-media",
    title: "Social Media Designer",
    tagline:
      "Craft cohesive carousels, launch posts, and story visuals tuned to your brand's voice and palette.",
    category: "Content",
    href: "/social-media-designer",
    ctaLabel: "Open Social Studio",
    image: "/images/social-card.jpg",
    icon: Share2,
    features: ["Post & carousel grids", "Ready-to-post ratios", "Fast exports"],
  },
  {
    id: "packaging",
    title: "Packaging Designer",
    tagline:
      "Design boxes, pouches, and bottle labels with live dieline previews ready for real-world print runs.",
    category: "Print & Docs",
    href: "/packaging-designer",
    ctaLabel: "Open Packaging Studio",
    image: "/images/update-thumb.jpg",
    icon: Box,
    badge: "New",
    features: ["Box & pouch templates", "Live fold previews", "Print-ready files"],
  },
  {
    id: "pdf-editor",
    title: "PDF Editor",
    tagline:
      "Polish brand books, proposals, invoices, and print specifications without leaving your workspace.",
    category: "Print & Docs",
    href: "/pdf-editor",
    ctaLabel: "Open PDF Editor",
    image: "/images/brand-card.jpg",
    icon: FileText,
    features: ["Clean document editing", "Brand guide polish", "Instant download"],
  },
];

const QUICK_LINKS = [
  {
    title: "Logo Studio",
    desc: "Fine-tune generated logos",
    href: "/logo-studio",
    icon: Wand2,
  },
  {
    title: "Brand Kits",
    desc: "Organize colors & files",
    href: "/brand-kits",
    icon: Palette,
  },
  {
    title: "My Projects",
    desc: "Group campaign assets",
    href: "/my-projects",
    icon: FolderKanban,
  },
  {
    title: "My Assets",
    desc: "All saved designs",
    href: "/my-assets",
    icon: Layers,
  },
];

export default function ServicesWorkspace() {
  const [selectedFilter, setSelectedFilter] = useState<ServiceFilter>("All");

  const filteredServices =
    selectedFilter === "All"
      ? SERVICES
      : SERVICES.filter((service) => service.category === selectedFilter);

  return (
    <div className="relative min-h-screen bg-[#F7F6F3] text-[#111113]">
      {/* Subtle Top Black Fade behind Fixed Navbar */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-20 h-28 bg-gradient-to-b from-black/45 via-black/15 to-transparent" />

      <div className="relative z-10 max-w-6xl mx-auto px-6 md:px-10 pt-32 pb-24">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mb-10"
        >
          <p className="text-xs uppercase tracking-[0.14em] text-black/45 mb-2">
            Artystry Studios
          </p>
          <h1 className="text-3xl md:text-4xl font-medium tracking-tight text-[#111113]">
            Creative Services
          </h1>
          <p className="mt-2.5 text-sm md:text-[15px] text-black/55 max-w-xl leading-relaxed">
            Choose a studio below to start designing logos, brand identities,
            packaging, social visuals, or documents.
          </p>
        </motion.div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 pb-6 mb-8 border-b border-black/10">
          {FILTERS.map((filter) => {
            const isActive = selectedFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setSelectedFilter(filter)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#111113] text-white"
                    : "text-black/60 hover:text-black hover:bg-black/5"
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>

        {/* Main Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service, idx) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.4,
                  delay: idx * 0.05,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <Link
                  href={service.href}
                  className="group h-full flex flex-col rounded-[26px] p-3.5 bg-white/75 backdrop-blur-md border border-black/[0.08] hover:bg-white hover:shadow-[0_22px_50px_rgba(0,0,0,0.08)] transition-all duration-300"
                >
                  {/* Visual Preview */}
                  <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#111113] mb-4">
                    <img
                      src={service.image}
                      alt={service.title}
                      className="w-full h-full object-cover opacity-90 transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-md text-[#111113] flex items-center justify-center shadow-sm">
                        <Icon className="w-4 h-4" />
                      </span>
                      {service.badge && (
                        <span className="px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md text-white text-[10px] font-medium">
                          {service.badge}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="px-1.5 pb-1.5 flex-1 flex flex-col">
                    <p className="text-[11px] font-medium text-black/40 mb-1">
                      {service.category}
                    </p>
                    <h2 className="text-lg font-medium tracking-tight text-neutral-900">
                      {service.title}
                    </h2>
                    <p className="mt-1.5 text-sm text-black/55 leading-relaxed flex-1">
                      {service.tagline}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {service.features.map((feat) => (
                        <span
                          key={feat}
                          className="px-2.5 py-1 rounded-full bg-black/[0.04] text-[11px] text-black/60"
                        >
                          {feat}
                        </span>
                      ))}
                    </div>

                    {/* Action Row */}
                    <div className="mt-5 pt-3.5 border-t border-black/[0.06] flex items-center justify-between">
                      <span className="text-xs font-medium text-[#111113]">
                        {service.ctaLabel}
                      </span>
                      <span className="w-8 h-8 rounded-full bg-black/[0.04] group-hover:bg-[#111113] group-hover:text-white flex items-center justify-center text-neutral-700 transition-all duration-300">
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Companion Workspace Shortcuts */}
        <div className="mt-16 pt-10 border-t border-black/10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
            <div>
              <h2 className="text-lg font-medium tracking-tight text-[#111113]">
                Workspace Shortcuts
              </h2>
              <p className="text-xs sm:text-sm text-black/50 mt-0.5">
                Manage your saved designs, brand kits, and ongoing campaigns.
              </p>
            </div>
            <Link
              href="/prompt-guide"
              className="text-xs font-medium text-[#111113] inline-flex items-center gap-1 hover:underline underline-offset-4 w-fit"
            >
              Read Prompt Guide
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {QUICK_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group rounded-2xl p-4 bg-white/65 border border-black/[0.07] hover:bg-white hover:shadow-[0_12px_30px_rgba(0,0,0,0.05)] transition-all flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-black/[0.04] text-neutral-800 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#111113] truncate">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-black/45 truncate">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-black/35 group-hover:text-[#111113] shrink-0 transition-colors" />
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}