"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, ArrowUp, FileText, X } from "lucide-react";

interface UploadedAsset {
  id: string;
  name: string;
  type: "image" | "document";
  previewUrl?: string;
}

export default function HeroSearchSection() {
  const [prompt, setPrompt] = useState("");
  const [assets, setAssets] = useState<UploadedAsset[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const newAssets: UploadedAsset[] = files.map((file) => {
      const isImage = file.type.startsWith("image/");
      return {
        id: `${file.name}-${Date.now()}-${Math.random()}`,
        name: file.name,
        type: isImage ? "image" : "document",
        previewUrl: isImage ? URL.createObjectURL(file) : undefined,
      };
    });

    setAssets((prev) => [...prev, ...newAssets].slice(0, 5));
    e.target.value = "";
  };

  const removeAsset = (id: string) => {
    setAssets((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() && assets.length === 0) return;
    console.log("Submitted:", { prompt, assets });
  };

  return (
    <section className="relative w-full min-h-[100svh] flex flex-col justify-between overflow-hidden bg-[#0B0B0D]">
      {/* Cinematic Background with Slow Reveal */}
      <motion.img
        initial={{ scale: 1.07, opacity: 0.85 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
        src="/images/hero-bg.jpg"
        alt="Creative studio background"
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Cinematic Dual Vignette */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/30 to-black/75" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(0,0,0,0.45)_100%)]" />

      {/* Centered Editorial Title */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 pt-32 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-4xl mx-auto"
        >
          <h1 className="font-serif text-3xl sm:text-5xl md:text-[56px] text-white tracking-[0.04em] leading-[1.12] uppercase drop-shadow-md">
            Your Idea, Uniquely <br /> Yours - Creatively Expressed.
          </h1>
          <p className="font-serif mt-5 text-sm md:text-lg text-white/80 max-w-md mx-auto leading-relaxed tracking-wide">
            Avail the services of a creative designer <br /> with minimal effort
            on your part.
          </p>
        </motion.div>
      </div>

      {/* Bottom Frosted Glass Command Dock */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 w-full rounded-t-[40px] bg-black/35 backdrop-blur-3xl border-t border-white/15 shadow-[0_-24px_80px_rgba(0,0,0,0.35)] px-6 py-10 md:py-12 text-center"
      >
        <p className="text-[11px] font-medium tracking-[0.3em] uppercase text-white/75 mb-6">
          Turn Your Idea Into a Logo
        </p>

        <form
          onSubmit={handleSubmit}
          className="max-w-2xl mx-auto rounded-[28px] glass-light px-6 py-5 text-left transition-all duration-300 focus-within:bg-white/20 focus-within:border-white/50 focus-within:shadow-[0_20px_60px_rgba(0,0,0,0.3)]"
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe Your Logo"
            className="w-full bg-transparent text-white placeholder-white/70 text-sm md:text-base outline-none mb-6 tracking-wide"
          />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf,.doc,.docx,.txt"
                multiple
                onChange={handleFileChange}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Upload image or document"
                className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/35 border border-white/30 flex items-center justify-center text-white transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>

              <AnimatePresence>
                {assets.length > 0 && (
                  <div className="flex items-center gap-2.5">
                    {assets.map((asset) => (
                      <motion.div
                        key={asset.id}
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.5, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="relative group"
                      >
                        <div className="w-10 h-10 rounded-full bg-neutral-200/90 border border-white/75 overflow-hidden flex items-center justify-center shadow-md">
                          {asset.type === "image" && asset.previewUrl ? (
                            <img
                              src={asset.previewUrl}
                              alt={asset.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <FileText className="w-4 h-4 text-neutral-700" />
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => removeAsset(asset.id)}
                          className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-black/90 text-white hidden group-hover:flex items-center justify-center cursor-pointer shadow"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>

                        <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute left-1/2 -translate-x-1/2 bottom-full mb-2.5 px-2.5 py-1 rounded-lg bg-black/90 text-white text-[11px] whitespace-nowrap shadow-xl z-30 border border-white/10">
                          {asset.name}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="submit"
              aria-label="Generate"
              className="w-10 h-10 rounded-full bg-[#5CA9AD] hover:bg-[#4c969a] border border-white/30 flex items-center justify-center text-white transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg cursor-pointer"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </form>

        <a
          href="#how-it-works"
          className="inline-block mt-6 text-xs text-white/70 underline underline-offset-4 decoration-white/35 hover:text-white hover:decoration-white transition-colors"
        >
          Exactly how to write the prompt
        </a>
      </motion.div>
    </section>
  );
}