"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Play } from "lucide-react";

export default function UserGuideCalloutSection() {
  return (
    <section className="max-w-7xl mx-auto px-6 md:px-10 py-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-[28px] border border-black/[0.08] bg-white/75 backdrop-blur-md p-6 sm:p-8 md:p-10 shadow-[0_18px_45px_rgba(0,0,0,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        {/* Left: Copy */}
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/[0.04] text-[11px] font-medium text-neutral-600 mb-3">
            <BookOpen className="w-3 h-3" />
            Step-by-step Walkthroughs
          </div>

          <h2 className="text-xl sm:text-2xl font-medium tracking-tight text-neutral-900 leading-snug">
            New to Artystry? Explore the User Guide.
          </h2>
          <p className="mt-2 text-sm text-black/55 leading-relaxed">
            Short video tutorials for every studio—from writing your first logo
            prompt to building brand kits, social visuals, packaging, and PDFs.
          </p>
        </div>

        {/* Right: Actions */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            href="/user-guide"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111113] text-white text-xs font-medium hover:bg-black/85 transition"
          >
            <Play className="w-3 h-3 fill-white" />
            <span>Open User Guide</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>

          <Link
            href="/prompt-guide"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-black/10 bg-white/80 hover:bg-black/5 text-xs font-medium text-neutral-800 transition"
          >
            Prompt Guide
          </Link>
        </div>
      </motion.div>
    </section>
  );
}