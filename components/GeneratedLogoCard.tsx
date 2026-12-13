"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Download, Info, RefreshCw, Sparkles } from "lucide-react";

export interface GeneratedLogo {
  id: string;
  title: string;
  prompt: string;
  description: string;
  tags: string[];
  accentColor: string;
  imageUrl?: string;
}

interface GeneratedLogoCardProps {
  logo: GeneratedLogo;
  index: number;
  isSelected: boolean;
  onSelect: () => void;
  onChangeClick: (logo: GeneratedLogo) => void;
  onFinalizeClick: (logo: GeneratedLogo) => void;
  onDownloadClick: (logo: GeneratedLogo) => void;
  onInfoClick: (logo: GeneratedLogo) => void;
}

export default function GeneratedLogoCard({
  logo,
  index,
  isSelected,
  onSelect,
  onChangeClick,
  onFinalizeClick,
  onDownloadClick,
  onInfoClick,
}: GeneratedLogoCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.06 }}
      onClick={onSelect}
      className={`relative aspect-square rounded-[28px] bg-white p-6 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 shadow-xl ${
        isSelected
          ? "ring-2 ring-[#5CA9AD] scale-[1.01]"
          : "hover:scale-[1.01]"
      }`}
    >
      {/* Logo Preview */}
      <div className="flex flex-col items-center text-center select-none w-full h-full justify-center">
        {logo.imageUrl ? (
          <img
            src={logo.imageUrl}
            alt={logo.title}
            className="max-h-[75%] max-w-[80%] object-contain"
          />
        ) : (
          <>
            <div
              className="w-24 h-24 rounded-full border-2 flex items-center justify-center mb-3"
              style={{ borderColor: logo.accentColor }}
            >
              <span
                className="font-serif text-3xl font-bold"
                style={{ color: logo.accentColor }}
              >
                {logo.title.charAt(0).toUpperCase()}
              </span>
            </div>
            <p
              className="font-serif text-lg font-medium tracking-wide"
              style={{ color: logo.accentColor }}
            >
              {logo.title}
            </p>
          </>
        )}
      </div>

      {/* Action Buttons */}
      <AnimatePresence>
        {isSelected && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center gap-2"
          >
            {/* Change Button */}
            <button
              type="button"
              onClick={() => onChangeClick(logo)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/45 backdrop-blur-xl border border-white/40 text-white text-xs font-medium hover:bg-black/70 transition-colors cursor-pointer shadow-md"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Change</span>
            </button>

            {/* Finalize Button + Hover Tooltip */}
            <div className="relative group/finalize">
              <button
                type="button"
                onClick={() => onFinalizeClick(logo)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#5CA9AD]/90 backdrop-blur-xl border border-white/40 text-white text-xs font-medium hover:bg-[#4e999d] transition-colors cursor-pointer shadow-md"
              >
                <Sparkles className="w-3 h-3" />
                <span>Finalize</span>
              </button>

              <div className="pointer-events-none opacity-0 group-hover/finalize:opacity-100 transition-opacity duration-200 absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-3 py-1.5 rounded-xl bg-black/90 border border-white/15 text-white text-[11px] whitespace-nowrap shadow-xl z-30">
                Finalize this in logo studio
              </div>
            </div>

            {/* Download Button */}
            <button
              type="button"
              onClick={() => onDownloadClick(logo)}
              aria-label="Download logo"
              className="w-8 h-8 rounded-full bg-black/45 backdrop-blur-xl border border-white/40 text-white flex items-center justify-center hover:bg-black/70 transition-colors cursor-pointer shadow-md"
            >
              <Download className="w-3.5 h-3.5" />
            </button>

            {/* Info Button */}
            <button
              type="button"
              onClick={() => onInfoClick(logo)}
              aria-label="Logo info"
              className="w-8 h-8 rounded-full bg-black/45 backdrop-blur-xl border border-white/40 text-white flex items-center justify-center hover:bg-black/70 transition-colors cursor-pointer shadow-md"
            >
              <Info className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}