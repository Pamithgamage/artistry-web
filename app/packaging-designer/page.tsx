"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Search, Box, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import { PACKAGING_TYPES } from "@/lib/packaging-data";

export default function PackagingTypeSelectPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(PACKAGING_TYPES.map((p) => p.category)))],
    []
  );

  const filtered = useMemo(
    () =>
      PACKAGING_TYPES.filter((p) => {
        const matchCat = category === "All" || p.category === category;
        const matchQuery =
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.description.toLowerCase().includes(search.toLowerCase()) ||
          p.category.toLowerCase().includes(search.toLowerCase());
        return matchCat && matchQuery;
      }),
    [search, category]
  );

  return (
    <div className="min-h-screen bg-[#f6f6f4] text-slate-900 relative overflow-x-clip">
      {/* Navbar visible on top with soft dark fade behind it */}
      <div className="pointer-events-none fixed inset-x-0 top-0 h-28 bg-gradient-to-b from-black/75 via-black/30 to-transparent z-20" />
      <Navbar />

      <main className="max-w-6xl mx-auto px-5 md:px-10 pt-32 pb-20 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="text-center max-w-2xl mx-auto mb-10"
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 border border-black/10 text-[11px] font-semibold uppercase tracking-wider text-teal-700 mb-3">
            <Box className="w-3.5 h-3.5" /> Packaging Designer
          </span>
          <h1 className="font-serif text-3xl md:text-5xl font-semibold tracking-tight text-slate-900">
            Select your packaging type
          </h1>
          <p className="text-sm text-slate-600 mt-3 leading-relaxed">
            Choose a structural dieline template to open the interactive cutter,
            edit individual sides, apply unified gradients, and export print-ready files.
          </p>
        </motion.div>

        {/* Search + Category Pills */}
        <div className="rounded-3xl bg-white/80 backdrop-blur-xl border border-black/8 p-4 shadow-sm mb-8 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search packaging types (box, tin, canister, coffee bag, pouch...)"
              className="w-full h-11 pl-11 pr-4 rounded-2xl bg-slate-50 border border-black/8 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition ${
                  category === cat
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((pkg, idx) => (
            <motion.button
              key={pkg.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04, duration: 0.35 }}
              onClick={() => router.push(`/packaging-designer/editor?type=${pkg.id}`)}
              className="group text-left p-5 rounded-3xl bg-white/85 backdrop-blur-xl border border-black/8 hover:border-teal-500 hover:shadow-xl transition flex flex-col justify-between min-h-[190px]"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                    {pkg.category}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {pkg.defaultDims.width}×{pkg.defaultDims.height} mm
                  </span>
                </div>
                <h2 className="text-lg font-semibold text-slate-900 group-hover:text-teal-700 transition">
                  {pkg.name}
                </h2>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                  {pkg.description}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between text-xs font-semibold text-teal-700">
                <span>Open Editor</span>
                <span className="w-7 h-7 rounded-full bg-teal-50 group-hover:bg-teal-600 group-hover:text-white flex items-center justify-center transition">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </motion.button>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-sm text-slate-500">
            No packaging types match &ldquo;{search}&rdquo;.
          </div>
        )}
      </main>
    </div>
  );
}