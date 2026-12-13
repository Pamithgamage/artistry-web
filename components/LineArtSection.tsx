"use client";

import { motion } from "framer-motion";

export default function LineArtSection() {
  return (
    <section className="relative w-full max-w-7xl mx-auto px-6 md:px-10 py-16">
      <div className="relative w-full min-h-[420px] md:min-h-[560px] flex flex-col md:block">
        <img
          src="/images/line-art.png"
          alt="Artystry Line Art Illustration"
          className="w-full h-auto object-contain select-none mix-blend-multiply opacity-90"
        />

        {/* Floating Glass Box */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="md:absolute md:top-10 md:left-6 max-w-md p-7 rounded-3xl glass-card z-10 mt-4 md:mt-0"
        >
          <p className="text-xs md:text-sm text-neutral-700 leading-[1.85]">
            Artystry is a creative thinking company that transforms ideas into
            meaningful creative solutions through the power of imagination,
            innovation, and technology. We believe creativity has no boundaries,
            combining human skills and craftsmanship with modern technologies to
            bring ideas to life. Whether through human creativity or
            technological innovation, Artystry provides the freedom to turn any
            vision into reality. We don’t just create; we think, innovate, and
            transform.
          </p>
        </motion.div>
      </div>
    </section>
  );
}