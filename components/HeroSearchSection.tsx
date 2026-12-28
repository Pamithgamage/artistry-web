"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Cinzel } from "next/font/google";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, ArrowUp, FileText, X } from "lucide-react";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400"],
});

interface UploadedAsset {
  id: string;
  name: string;
  type: "image" | "document";
  previewUrl?: string;
}

const QUICK_PROMPTS = [
  "Minimal botanical emblem",
  "Luxury serif monogram",
  "Modern tech wordmark",
];

export default function HeroSearchSection() {
  const router = useRouter();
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

  const goToLogoDesigner = () => {
    const trimmed = prompt.trim();
    if (trimmed) {
      router.push(`/logo-designer?prompt=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/logo-designer");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    goToLogoDesigner();
  };

  return (
    <section className="relative w-full min-h-[100svh] flex flex-col items-center justify-center overflow-hidden bg-[#0A0A0C]">
      {/* Cinematic Background */}
      <motion.img
        initial={{ scale: 1.06, opacity: 0.9 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
        src="/images/hero-bg.jpg"
        alt="Creative studio background"
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Soft Balanced Vignette */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/25 to-black/75" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_35%,rgba(0,0,0,0.45)_100%)]" />

      {/* Centered Editorial Content + Floating Command Bar */}
      <div className="relative z-10 w-full max-w-4xl mx-auto px-6 pt-28 pb-16 flex flex-col items-center text-center">
        {/* Heading (Cinzel Regular, smaller size, letter-spacing: 0) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1
            className={`${cinzel.className} text-2xl sm:text-4xl md:text-[42px] font-normal text-white tracking-[0] leading-[1.2] drop-shadow-[0_4px_24px_rgba(0,0,0,0.35)]`}
          >
            Your Idea, Uniquely Yours,
            <br className="hidden sm:block" /> Creatively Expressed.
          </h1>
          <p className="mt-4 text-sm sm:text-base text-white/80 max-w-md mx-auto leading-relaxed font-normal tracking-normal">
            Design logos, brand identities, and packaging with the clarity of a
            creative studio.
          </p>
        </motion.div>

        {/* Floating Frosted Glass Command Bar */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-2xl mt-12"
        >
          <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-white/65 mb-4">
            Turn Your Idea Into a Logo
          </p>

          <form
            onSubmit={handleSubmit}
            className="w-full rounded-[26px] border border-white/20 bg-black/30 backdrop-blur-2xl px-5 py-4 sm:px-6 sm:py-5 text-left shadow-[0_24px_64px_rgba(0,0,0,0.38),inset_0_1px_0_rgba(255,255,255,0.18)] transition-all duration-300 focus-within:bg-black/40 focus-within:border-white/40 focus-within:shadow-[0_28px_72px_rgba(0,0,0,0.48),inset_0_1px_0_rgba(255,255,255,0.28)]"
          >
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe your logo idea..."
              className="w-full bg-transparent text-white placeholder-white/55 text-sm sm:text-base outline-none mb-4"
            />

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 flex-wrap">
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
                  title="Attach image or document"
                  className="w-9 h-9 rounded-full bg-white/12 hover:bg-white/25 border border-white/20 flex items-center justify-center text-white/90 transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>

                <AnimatePresence>
                  {assets.map((asset) => (
                    <motion.div
                      key={asset.id}
                      initial={{ scale: 0.7, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.7, opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="relative group"
                    >
                      <div className="h-9 pl-1 pr-2.5 rounded-full bg-white/15 border border-white/25 flex items-center gap-2 text-white backdrop-blur-md">
                        <div className="w-7 h-7 rounded-full overflow-hidden bg-white/90 flex items-center justify-center shrink-0">
                          {asset.type === "image" && asset.previewUrl ? (
                            <img
                              src={asset.previewUrl}
                              alt={asset.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <FileText className="w-3.5 h-3.5 text-zinc-700" />
                          )}
                        </div>
                        <span className="max-w-[100px] truncate text-[11px] text-white/85">
                          {asset.name}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeAsset(asset.id)}
                        aria-label={`Remove ${asset.name}`}
                        className="absolute -top-1.5 -right-1 w-4 h-4 rounded-full bg-black/90 border border-white/20 text-white hidden group-hover:flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              <button
                type="submit"
                onClick={goToLogoDesigner}
                aria-label="Go to Logo Designer"
                className="w-9 h-9 rounded-full bg-[#5CA9AD] hover:bg-[#4c969a] border border-white/25 flex items-center justify-center text-white transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg shrink-0 cursor-pointer"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Subtle Quick Prompt Suggestions */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {QUICK_PROMPTS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => setPrompt(suggestion)}
                className="rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-1.5 text-[11px] text-white/75 backdrop-blur-md transition-all duration-200 hover:border-white/35 hover:bg-white/15 hover:text-white cursor-pointer"
              >
                {suggestion}
              </button>
            ))}
          </div>

          <a
            href="/prompt-guide"
            className="inline-block mt-6 text-xs text-white/60 underline underline-offset-4 decoration-white/25 hover:text-white hover:decoration-white/70 transition-colors"
          >
            Exactly how to write the prompt
          </a>
        </motion.div>
      </div>
    </section>
  );
}