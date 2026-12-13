"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const updates = [
  {
    id: 1,
    title: "Artystry has Launched new movie",
    date: "Nov, 11 2026",
    image: "/images/update-thumb.jpg",
  },
  {
    id: 2,
    title: "Artystry has Launched new movie",
    date: "Nov, 11 2026",
    image: "/images/update-thumb.jpg",
  },
  {
    id: 3,
    title: "Artystry has Launched new movie",
    date: "Nov, 11 2026",
    image: "/images/update-thumb.jpg",
  },
];

export default function LatestUpdatesSection() {
  return (
    <section className="max-w-7xl mx-auto px-6 md:px-10 py-16">
      <div className="flex items-end justify-between mb-10 border-t border-black/10 pt-14">
        <div>
          <p className="text-xs text-neutral-500 font-medium tracking-wide mb-1">
            Artystry
          </p>
          <h2 className="text-2xl md:text-3xl font-medium tracking-tight text-neutral-900">
            Latest Updates
          </h2>
        </div>

        <a
          href="#updates"
          className="px-5 py-2 rounded-full text-xs font-medium text-neutral-800 border border-black/10 glass-card hover:bg-neutral-900 hover:text-white transition-all duration-300"
        >
          View More
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {updates.map((item, idx) => (
          <motion.article
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: idx * 0.1 }}
            whileHover={{ y: -5 }}
            className="group rounded-3xl p-3.5 glass-card transition-all duration-300 hover:shadow-[0_24px_50px_rgba(0,0,0,0.08)] cursor-pointer"
          >
            <div className="aspect-square rounded-2xl overflow-hidden mb-4 bg-neutral-200">
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </div>
            <div className="px-1.5 pb-2 flex items-end justify-between gap-3">
              <div>
                <h3 className="text-base font-medium tracking-tight text-neutral-900 leading-snug">
                  {item.title}
                </h3>
                <p className="mt-2 text-[11px] font-medium text-neutral-500">
                  {item.date}
                </p>
              </div>
              <span className="w-8 h-8 rounded-full bg-black/[0.04] group-hover:bg-neutral-900 group-hover:text-white flex items-center justify-center text-neutral-600 transition-all duration-300 shrink-0">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}