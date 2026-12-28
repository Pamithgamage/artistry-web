"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Cinzel } from "next/font/google";
import { motion } from "framer-motion";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400"],
});

// ඔබේ සැබෑ Cloudinary direct .mp4 video link එක මෙතනට දාන්න
const CLOUDINARY_VIDEO_URL =
  "https://res.cloudinary.com/uhdotg2z/video/upload/v1796457012/Timeline_1.mov";

export default function LogoCtaBannerSection() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.play().catch(() => {});
  }, []);

  return (
    <section className="w-full py-6">
      <div className="max-w-7xl mx-auto px-6 md:px-10 mb-8">
        <div className="h-px bg-black/10 w-full" />
      </div>

      <div className="relative w-full h-[260px] md:h-[320px] overflow-hidden bg-[#140F0D] flex items-center justify-center">
        {/* Background Auto-Playing Video */}
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 z-0 w-full h-full object-cover scale-105"
        >
          <source src={CLOUDINARY_VIDEO_URL} type="video/mp4" />
        </video>

        {/* Glassmorphism Texture Overlay */}
        <div className="pointer-events-none absolute inset-0 z-[1] bg-black/45 backdrop-blur-xl" />
        <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-black/50 via-transparent to-black/50" />

        {/* Centered Editorial Content */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className={`${cinzel.className} relative z-10 max-w-3xl mx-auto px-6 text-center font-normal tracking-[0]`}
        >
          <h2 className="text-xl sm:text-2xl md:text-3xl font-normal text-white tracking-[0] leading-snug uppercase drop-shadow-sm">
            Beyond the Perfect Logo, Lies the <br className="hidden sm:block" />{" "}
            Art of True Identity.
          </h2>

          <button
            type="button"
            onClick={() => router.push("/logo-designer")}
            className="mt-6 inline-flex items-center justify-center px-8 py-2.5 rounded-full glass-light text-xs md:text-sm font-normal tracking-[0] text-white hover:bg-white/25 hover:scale-105 active:scale-95 transition-all duration-300 shadow-lg cursor-pointer"
          >
            Create Now
          </button>
        </motion.div>
      </div>
    </section>
  );
}