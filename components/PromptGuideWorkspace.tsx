"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Copy,
  Check,
  ArrowRight,
  XCircle,
  CheckCircle2,
  Wand2,
  Layers,
  Palette,
  Type,
  Target,
  Sliders,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

const FORMULA_STEPS = [
  {
    step: "01",
    title: "Subject & Core Symbol",
    icon: Target,
    desc: "Name the brand type and the exact visual motif or wordmark you want.",
    example: "Minimalist tea leaf emblem for 'Ceylon Aura'",
  },
  {
    step: "02",
    title: "Visual Style",
    icon: Layers,
    desc: "Specify an art direction instead of vague words like 'nice' or 'cool'.",
    example: "geometric monoline vector, flat luxury editorial",
  },
  {
    step: "03",
    title: "Color Palette",
    icon: Palette,
    desc: "Give 2–3 exact hues or hex colors to anchor the identity.",
    example: "deep emerald (#064e3b) and muted gold (#d4af37)",
  },
  {
    step: "04",
    title: "Typography & Tone",
    icon: Type,
    desc: "State the font mood and emotional feel for the audience.",
    example: "refined serif wordmark, calm, heritage, timeless",
  },
  {
    step: "05",
    title: "Technical Constraints",
    icon: Sliders,
    desc: "Keep outputs clean and usable for print or vector editing.",
    example: "centered on solid white background, no 3D mockup",
  },
];

const EXAMPLES = [
  {
    tool: "Logo Designer",
    weak: "Make me a nice logo for my tea shop.",
    strong:
      "Minimalist geometric tea leaf emblem for a luxury Ceylon tea brand, clean monoline vector, deep emerald (#064e3b) and warm gold (#d4af37), timeless editorial feel, centered on a solid white background, no shadows or 3D mockups.",
  },
  {
    tool: "Brand Identity Designer",
    weak: "Brand identity for a clothing brand.",
    strong:
      "Complete brand identity guide for a modern linen apparel label targeting coastal minimalism. Include primary wordmark rules, warm sand/charcoal/olive palette, editorial serif + clean sans typography pairing, hang-tag and stationery layout concepts.",
  },
  {
    tool: "Packaging Vector Generator",
    weak: "Flower icon for box.",
    strong:
      "Symmetrical botanical corner crest SVG for a folding carton front panel, crisp thin stroke linework, balanced proportions, monochrome gold-ready paths, transparent background.",
  },
  {
    tool: "Social Media Designer",
    weak: "Instagram post for product launch.",
    strong:
      "Clean 4:5 editorial product launch poster featuring frosted glass framing, generous negative space for headline text, soft natural studio lighting, warm alabaster and obsidian palette.",
  },
];

const STYLE_OPTIONS = [
  "Minimalist",
  "Luxury Editorial",
  "Geometric Monoline",
  "Bold Modern",
  "Organic Handcrafted",
  "Heritage Emblem",
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function PromptGuideWorkspace() {
  // Interactive Prompt Builder state
  const [tool, setTool] = useState("Logo");
  const [brandName, setBrandName] = useState("");
  const [subject, setSubject] = useState("");
  const [style, setStyle] = useState("Minimalist");
  const [colors, setColors] = useState("deep emerald and muted gold");
  const [background, setBackground] = useState("solid white background");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const builtPrompt = useMemo(() => {
    const cleanBrand = brandName.trim() || "a modern creative brand";
    const cleanSubject = subject.trim() || "clean geometric symbol";
    const cleanColors = colors.trim() || "monochrome charcoal and ivory";
    const cleanBg = background.trim() || "solid white background";

    return `${style} ${tool.toLowerCase()} design featuring ${cleanSubject} for ${cleanBrand}, color palette of ${cleanColors}, crisp balanced composition, clean vector-friendly lines, centered on a ${cleanBg}, no clutter or unnecessary mockups.`;
  }, [tool, brandName, subject, style, colors, background]);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 2000);
  };

  return (
    <div className="relative min-h-screen bg-[#f8f9fb] text-zinc-900 overflow-x-hidden">
      {/* Top black fade behind fixed <Navbar /> */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-20 h-36 bg-gradient-to-b from-black/75 via-black/35 to-transparent"
        aria-hidden="true"
      />

      {/* Ambient glows */}
      <div
        className="pointer-events-none fixed -top-24 left-1/4 h-96 w-96 rounded-full bg-emerald-200/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed top-56 right-1/5 h-80 w-80 rounded-full bg-slate-300/25 blur-3xl"
        aria-hidden="true"
      />

      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-24 pt-28 sm:px-6 lg:px-8">
        {/* Hero */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/70 px-3.5 py-1 text-xs font-medium text-zinc-700 shadow-xs backdrop-blur-xl">
            <Wand2 className="h-3.5 w-3.5 text-emerald-600" />
            Prompt Craft Guide
          </span>

          <h1 className="mt-4 text-3xl font-medium tracking-tight text-zinc-950 sm:text-5xl">
            Exactly How to Write the Prompt
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-zinc-500 sm:text-base">
            Clear structure produces cleaner logos, vectors, and brand
            identities. Use the 5-part formula below or build a prompt right
            inside this page.
          </p>
        </div>

        {/* 5-Part Formula */}
        <section className="mt-12">
          <h2 className="mb-5 text-lg font-medium text-zinc-950">
            The 5-Part Prompt Formula
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {FORMULA_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="flex flex-col rounded-3xl border border-white/80 bg-white/75 p-5 shadow-[0_8px_28px_rgba(0,0,0,0.04)] backdrop-blur-xl"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-medium text-zinc-400">
                      {item.step}
                    </span>
                    <Icon className="h-4 w-4 text-zinc-700" />
                  </div>
                  <h3 className="mt-3 text-sm font-medium text-zinc-950">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
                    {item.desc}
                  </p>
                  <p className="mt-auto pt-3 text-[11px] font-medium text-emerald-700">
                    &ldquo;{item.example}&rdquo;
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Interactive Prompt Builder */}
        <section className="mt-12 rounded-3xl border border-white/80 bg-white/80 p-6 shadow-[0_12px_40px_rgba(0,0,0,0.06)] backdrop-blur-xl sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-medium text-zinc-950">
                Interactive Prompt Builder
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                Fill in a few cues to assemble a clean, ready-to-use prompt.
              </p>
            </div>
            <Sparkles className="h-5 w-5 text-zinc-400" />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Output Type
                  </label>
                  <select
                    value={tool}
                    onChange={(e) => setTool(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-zinc-400"
                  >
                    <option value="Logo">Logo</option>
                    <option value="Brand Identity">Brand Identity</option>
                    <option value="Packaging Vector">Packaging Vector</option>
                    <option value="Social Media Post">Social Media Post</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Brand / Business
                  </label>
                  <input
                    type="text"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="e.g. Ceylon Aura"
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-zinc-400"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  Core Symbol / Concept
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. single continuous-line tea leaf emblem"
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-zinc-400"
                />
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-zinc-700">
                  Visual Style
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {STYLE_OPTIONS.map((opt) => {
                    const active = style === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setStyle(opt)}
                        className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                          active
                            ? "border-zinc-950 bg-zinc-950 text-white"
                            : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Color Palette
                  </label>
                  <input
                    type="text"
                    value={colors}
                    onChange={(e) => setColors(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs outline-none focus:border-zinc-400"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Background
                  </label>
                  <input
                    type="text"
                    value={background}
                    onChange={(e) => setBackground(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs outline-none focus:border-zinc-400"
                  />
                </div>
              </div>
            </div>

            {/* Live Prompt Output */}
            <div className="flex flex-col justify-between rounded-2xl border border-zinc-900/10 bg-zinc-950 p-5 text-white shadow-lg">
              <div>
                <span className="text-[11px] font-medium uppercase tracking-wider text-white/50">
                  Generated Prompt
                </span>
                <p className="mt-3 text-sm leading-relaxed text-white/90">
                  {builtPrompt}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleCopy(builtPrompt, "builder")}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-medium text-zinc-950 transition hover:bg-zinc-100"
                >
                  {copiedKey === "builder" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Prompt
                    </>
                  )}
                </button>

                <Link
                  href={`/logo-designer?prompt=${encodeURIComponent(
                    builtPrompt
                  )}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-medium text-white backdrop-blur-md transition hover:bg-white/20"
                >
                  Try in Logo Designer
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Weak vs Strong Examples */}
        <section className="mt-14">
          <h2 className="mb-5 text-lg font-medium text-zinc-950">
            Weak vs. Strong Prompt Examples
          </h2>
          <div className="grid gap-5 md:grid-cols-2">
            {EXAMPLES.map((ex, i) => (
              <div
                key={ex.tool}
                className="flex flex-col rounded-3xl border border-white/80 bg-white/75 p-5 shadow-[0_8px_28px_rgba(0,0,0,0.04)] backdrop-blur-xl"
              >
                <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                  {ex.tool}
                </span>

                <div className="mt-3 flex items-start gap-2 rounded-2xl bg-red-50/75 p-3 text-xs text-red-800">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                  <p>{ex.weak}</p>
                </div>

                <div className="mt-3 flex items-start gap-2 rounded-2xl bg-emerald-50/75 p-3 text-xs leading-relaxed text-emerald-950">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <p>{ex.strong}</p>
                </div>

                <div className="mt-auto flex items-center justify-between pt-4">
                  <button
                    type="button"
                    onClick={() => handleCopy(ex.strong, `ex-${i}`)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 hover:text-zinc-950"
                  >
                    {copiedKey === `ex-${i}` ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy strong prompt
                      </>
                    )}
                  </button>
                  <Link
                    href={`/logo-designer?prompt=${encodeURIComponent(
                      ex.strong
                    )}`}
                    className="text-xs font-medium text-zinc-900 underline underline-offset-4 hover:text-zinc-600"
                  >
                    Try it
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Do's & Don'ts */}
        <section className="mt-14 grid gap-5 md:grid-cols-2">
          <div className="rounded-3xl border border-white/80 bg-white/75 p-6 backdrop-blur-xl">
            <h3 className="text-base font-medium text-zinc-950">Do</h3>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-zinc-600 sm:text-sm">
              <li>• Stick to 1 clear visual concept per prompt.</li>
              <li>• Mention hex codes or 2–3 cohesive colors.</li>
              <li>• Ask for solid backgrounds when creating logos or SVGs.</li>
              <li>• Specify exact aspect ratios for social posts (1:1, 4:5, 9:16).</li>
            </ul>
          </div>

          <div className="rounded-3xl border border-white/80 bg-white/75 p-6 backdrop-blur-xl">
            <h3 className="text-base font-medium text-zinc-950">Avoid</h3>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-zinc-600 sm:text-sm">
              <li>• Vague adjectives like &ldquo;cool&rdquo;, &ldquo;nice&rdquo;, or &ldquo;best&rdquo;.</li>
              <li>• Stacking 5 unrelated symbols into one logo.</li>
              <li>• Requesting long paragraphs of text inside raster images.</li>
              <li>• Asking for realistic shadows when you need flat print vectors.</li>
            </ul>
          </div>
        </section>
      </main>

      <AnimatePresence>
        {copiedKey && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-white/20 bg-zinc-950/90 px-4 py-2 text-xs font-medium text-white shadow-xl backdrop-blur-md"
          >
            Prompt copied to clipboard
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}