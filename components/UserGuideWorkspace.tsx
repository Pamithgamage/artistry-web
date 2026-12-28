"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowUpRight,
  Box,
  Compass,
  FileText,
  FolderKanban,
  Lightbulb,
  Palette,
  Pause,
  Play,
  Share2,
  Sparkles,
} from "lucide-react";

interface GuideSection {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  description: string;
  duration: string;
  // ඔබේ සැබෑ tutorial .mp4 video link එක මෙතනට දාන්න
  videoUrl: string;
  poster: string;
  steps: string[];
  tip: string;
  href: string;
  ctaLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const GUIDE_SECTIONS: GuideSection[] = [
  {
    id: "getting-started",
    step: "01",
    title: "Getting Started & Writing Prompts",
    subtitle: "Start from the Home command bar",
    description:
      "Begin by typing a clear description of your brand or idea right into the floating command bar on the home page. You can attach inspiration images or reference documents to guide the visual direction.",
    duration: "02:15",
    videoUrl: "/videos/demo-video.mp4",
    poster: "/images/hero-bg.jpg",
    steps: [
      "Open the home page and describe your brand name, industry, and desired style.",
      "Click the + icon to attach up to 5 reference images or brief documents.",
      "Use the quick prompt chips or check the Prompt Guide for stronger results.",
      "Submit your prompt to jump straight into Logo Designer with everything ready.",
    ],
    tip: "Include mood words like minimal, heritage, bold, or tactile to get sharper concepts on the first try.",
    href: "/prompt-guide",
    ctaLabel: "Open Prompt Guide",
    icon: Compass,
  },
  {
    id: "logo-designer",
    step: "02",
    title: "Logo Designer & Logo Studio",
    subtitle: "Generate and refine your mark",
    description:
      "Turn your prompt into clean logo concepts, compare directions side by side, and move your favorite mark into Logo Studio to polish typography, spacing, and color variations.",
    duration: "03:40",
    videoUrl: "/videos/demo-video.mp4",
    poster: "/images/update-thumb.jpg",
    steps: [
      "Review the generated logo concepts and save favorites to My Assets.",
      "Open a selected concept inside Logo Studio for fine-tuning.",
      "Adjust monochrome, light, and dark variations for real-world use.",
      "Export your finished logo files (automatically tracked in My Downloads).",
    ],
    tip: "Every generation is stored in AI Generation History so you can always revisit earlier directions or copy their prompts.",
    href: "/logo-designer",
    ctaLabel: "Open Logo Designer",
    icon: Sparkles,
  },
  {
    id: "brand-identity",
    step: "03",
    title: "Brand Identity Designer",
    subtitle: "Build a cohesive visual system",
    description:
      "Once your logo is locked, use Brand Identity Designer to pair fonts, build color palettes, and preview your mark across realistic brand touchpoints and guideline layouts.",
    duration: "03:10",
    videoUrl: "/videos/demo-video.mp4",
    poster: "/images/brand-card.jpg",
    steps: [
      "Pick your primary logo from My Assets or upload an existing mark.",
      "Choose your primary, secondary, and accent color swatches.",
      "Test typography pairings and inspect mockup previews.",
      "Save the full identity system into a Brand Kit for reuse across tools.",
    ],
    tip: "Keeping a clean Brand Kit lets you copy hex colors in one click across Social Media and Packaging projects.",
    href: "/brand-identity-designer",
    ctaLabel: "Open Brand Identity",
    icon: Palette,
  },
  {
    id: "social-media",
    step: "04",
    title: "Social Media Designer",
    subtitle: "Create posts, carousels & launch visuals",
    description:
      "Design on-brand social posts, stories, and editorial carousels that stay consistent with your colors, fonts, and tone without starting from scratch each time.",
    duration: "02:50",
    videoUrl: "/videos/demo-video.mp4",
    poster: "/images/social-card.jpg",
    steps: [
      "Select the post format you need (square, portrait carousel, or story).",
      "Apply your brand colors and pull logos directly from your saved assets.",
      "Refine headline hierarchy, spacing, and background imagery.",
      "Export high-resolution graphics ready for publishing.",
    ],
    tip: "Keep headlines short and leave generous breathing room so posts feel calm and readable on mobile screens.",
    href: "/social-media-designer",
    ctaLabel: "Open Social Studio",
    icon: Share2,
  },
  {
    id: "packaging",
    step: "05",
    title: "Packaging Designer",
    subtitle: "Design boxes, pouches & labels",
    description:
      "Move from flat artwork to print-ready packaging. Pick a structure template, arrange your brand graphics on the canvas, and preview how your design wraps around the product.",
    duration: "04:05",
    videoUrl: "/videos/demo-video.mp4",
    poster: "/images/brand-card.jpg",
    steps: [
      "Choose a packaging type such as a box, pouch, or bottle label.",
      "Place your logo, typography, and accent patterns on each panel.",
      "Check alignment, margins, and visual balance in the preview.",
      "Export your packaging layout and save the mockup to My Assets.",
    ],
    tip: "Save packaging mockups inside My Projects alongside your logo so everything for a launch stays grouped together.",
    href: "/packaging-designer",
    ctaLabel: "Open Packaging Studio",
    icon: Box,
  },
  {
    id: "pdf-editor",
    step: "06",
    title: "PDF Editor & Documents",
    subtitle: "Polish brand guides & client files",
    description:
      "Manage and edit brand guidelines, proposals, print specs, and invoices in one place. Keep drafts organized in Documents and polish layouts inside the PDF Editor.",
    duration: "02:30",
    videoUrl: "/videos/demo-video.mp4",
    poster: "/images/update-thumb.jpg",
    steps: [
      "Upload an existing PDF or create a new file in Documents.",
      "Categorize documents as Brand Guide, Print Spec, Brief, Proposal, or Invoice.",
      "Open files in the PDF Editor to update copy, notes, or page layout.",
      "Download finalized PDFs — they are logged automatically in My Downloads.",
    ],
    tip: "Use status tags in Documents to track what's still a draft versus ready to send to clients or printers.",
    href: "/pdf-editor",
    ctaLabel: "Open PDF Editor",
    icon: FileText,
  },
  {
    id: "workspace-brand-kits",
    step: "07",
    title: "Projects, Assets & Brand Kits",
    subtitle: "Stay organized from idea to launch",
    description:
      "Group related work inside My Projects, store every saved design in My Assets, and combine approved files into shareable Brand Kits with Public or Private controls per file.",
    duration: "03:00",
    videoUrl: "/videos/demo-video.mp4",
    poster: "/images/hero-bg.jpg",
    steps: [
      "Check My Assets to view everything you've created or uploaded.",
      "Create a campaign inside My Projects and attach multiple assets to it.",
      "Combine selected project assets into a custom-named Brand Kit.",
      "Toggle individual files between Public and Private before publishing.",
    ],
    tip: "Review your Settings page anytime to export a JSON backup of your workspace data or manage your plan.",
    href: "/brand-kits",
    ctaLabel: "Open Brand Kits",
    icon: FolderKanban,
  },
];

function GuideVideoPlayer({
  src,
  poster,
  title,
  duration,
}: {
  src: string;
  poster: string;
  title: string;
  duration: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  return (
    <div className="relative group rounded-[22px] overflow-hidden bg-[#0B0B0D] aspect-video ring-1 ring-black/10 shadow-[0_20px_50px_rgba(0,0,0,0.12)]">
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        playsInline
        controls={isPlaying}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        className="w-full h-full object-cover"
      />

      {!isPlaying && (
        <>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
          <button
            type="button"
            onClick={togglePlay}
            aria-label={`Play tutorial for ${title}`}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/35 text-white flex items-center justify-center transition-all duration-300 hover:scale-105 cursor-pointer"
          >
            <Play className="w-6 h-6 fill-white ml-0.5" />
          </button>

          <div className="pointer-events-none absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-[11px] text-white/90">
            <span className="px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md">
              Tutorial Video
            </span>
            <span className="px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md">
              {duration}
            </span>
          </div>
        </>
      )}

      {isPlaying && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label={`Pause tutorial for ${title}`}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 backdrop-blur-md text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
        >
          <Pause className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

export default function UserGuideWorkspace() {
  const [activeNav, setActiveNav] = useState(GUIDE_SECTIONS[0].id);

  const scrollToSection = (id: string) => {
    setActiveNav(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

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
          className="mb-12"
        >
          <p className="text-xs uppercase tracking-[0.14em] text-black/45 mb-2">
            Documentation & Tutorials
          </p>
          <h1 className="text-3xl md:text-4xl font-medium tracking-tight text-[#111113]">
            User Guide
          </h1>
          <p className="mt-2.5 text-sm md:text-[15px] text-black/55 max-w-2xl leading-relaxed">
            Learn how to go from a first prompt to finished brand identities,
            social visuals, packaging, and documents. Every section includes a
            short walkthrough video.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Sticky Sidebar Table of Contents */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-28">
            <div className="rounded-2xl p-3 bg-white/65 backdrop-blur-md border border-black/[0.07]">
              <p className="px-3 pt-1.5 pb-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-black/40">
                Guide Sections
              </p>
              <nav className="space-y-1">
                {GUIDE_SECTIONS.map((section) => {
                  const isActive = activeNav === section.id;
                  return (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() => scrollToSection(section.id)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all flex items-center gap-2.5 cursor-pointer ${
                        isActive
                          ? "bg-[#111113] text-white font-medium"
                          : "text-black/65 hover:text-[#111113] hover:bg-black/5"
                      }`}
                    >
                      <span
                        className={`text-[10px] ${
                          isActive ? "text-white/65" : "text-black/35"
                        }`}
                      >
                        {section.step}
                      </span>
                      <span className="truncate">{section.title}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* Guide Sections List */}
          <div className="lg:col-span-9 space-y-10">
            {GUIDE_SECTIONS.map((section, idx) => {
              const Icon = section.icon;
              return (
                <motion.section
                  key={section.id}
                  id={section.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.45,
                    delay: idx === 0 ? 0 : 0.04,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onViewportEnter={() => setActiveNav(section.id)}
                  className="scroll-mt-28 rounded-[28px] p-5 sm:p-8 bg-white/75 backdrop-blur-md border border-black/[0.08] shadow-[0_14px_40px_rgba(0,0,0,0.04)]"
                >
                  {/* Section Top Row */}
                  <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
                    <div className="flex items-start gap-3.5">
                      <span className="w-10 h-10 rounded-2xl bg-black/[0.05] text-[#111113] flex items-center justify-center shrink-0">
                        <Icon className="w-4.5 h-4.5" />
                      </span>
                      <div>
                        <p className="text-[11px] font-medium text-black/40 mb-0.5">
                          Step {section.step} · {section.subtitle}
                        </p>
                        <h2 className="text-xl sm:text-2xl font-medium tracking-tight text-[#111113]">
                          {section.title}
                        </h2>
                      </div>
                    </div>

                    <Link
                      href={section.href}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-black/10 bg-white/80 hover:bg-[#111113] hover:text-white text-xs font-medium text-[#111113] transition-all"
                    >
                      <span>{section.ctaLabel}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  {/* Description */}
                  <p className="text-sm sm:text-[15px] text-black/65 leading-relaxed mb-6">
                    {section.description}
                  </p>

                  {/* Section Video */}
                  <GuideVideoPlayer
                    src={section.videoUrl}
                    poster={section.poster}
                    title={section.title}
                    duration={section.duration}
                  />

                  {/* Step-by-Step Instructions */}
                  <div className="mt-6">
                    <p className="text-xs font-medium uppercase tracking-[0.08em] text-black/40 mb-3">
                      How it works
                    </p>
                    <ol className="space-y-2.5">
                      {section.steps.map((text, stepIdx) => (
                        <li
                          key={stepIdx}
                          className="flex items-start gap-3 text-sm text-black/75 leading-relaxed"
                        >
                          <span className="w-5 h-5 rounded-full bg-black/[0.06] text-[#111113] text-[11px] font-medium flex items-center justify-center shrink-0 mt-0.5">
                            {stepIdx + 1}
                          </span>
                          <span>{text}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Pro Tip */}
                  <div className="mt-6 rounded-2xl bg-black/[0.03] border border-black/[0.06] p-4 flex items-start gap-3">
                    <Lightbulb className="w-4 h-4 text-neutral-700 shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm text-black/65 leading-relaxed">
                      <span className="font-medium text-[#111113]">Tip: </span>
                      {section.tip}
                    </p>
                  </div>
                </motion.section>
              );
            })}

            {/* Bottom Help Card */}
            <div className="rounded-[24px] p-6 sm:p-7 bg-[#111113] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-medium tracking-tight">
                  Still have questions?
                </h3>
                <p className="mt-1 text-sm text-white/70">
                  Browse FAQs or reach out directly through Help &amp; Support.
                </p>
              </div>
              <Link
                href="/help"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-[#111113] text-xs font-medium hover:bg-white/90 transition w-fit shrink-0"
              >
                Visit Help &amp; Support
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}