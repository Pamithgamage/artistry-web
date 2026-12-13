"use client";

import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";

export default function PlatformIntroSection() {
  return (
    <section className="max-w-7xl mx-auto px-6 md:px-10 py-16">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start border-t border-black/10 pt-14"
      >
        <div className="md:col-span-4">
          <p className="text-xs text-neutral-500 font-medium tracking-wide mb-2">
            Artystry AI Studio
          </p>
          <h2 className="text-2xl md:text-3xl font-medium tracking-tight text-neutral-900 leading-snug">
            Create, Design in <br /> One Platform
          </h2>
        </div>

        <div className="md:col-span-8">
          <p className="text-sm md:text-[15px] text-neutral-600 leading-[1.85]">
            When it comes to a logo, you need more than just a simple image.
            Here, you can obtain all the professional-grade file formats that a
            designer would typically provide - without the high cost of hiring
            one. This platform is designed specifically for small business
            owners, offering the perfect space to secure a creative,
            high-quality design tailored exactly to your vision.
          </p>
        </div>
      </motion.div>

      <div className="mt-12 text-center">
        <a
          href="#how-it-works"
          className="inline-flex items-center gap-2 px-7 py-2.5 rounded-full text-xs font-medium text-neutral-900 border border-black/10 glass-card hover:bg-neutral-900 hover:text-white transition-all duration-300 group"
        >
          <span>Learn More</span>
          <ArrowDown className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
        </a>
      </div>
    </section>
  );
}