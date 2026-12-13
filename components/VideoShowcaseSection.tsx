"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Pause, Play } from "lucide-react";

export default function VideoShowcaseSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  return (
    <section id="how-it-works" className="max-w-7xl mx-auto px-6 md:px-10 py-10">
      <motion.div
        initial={{ opacity: 0, scale: 0.985 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative group rounded-[32px] overflow-hidden shadow-[0_30px_80px_rgba(0,0,0,0.16)] ring-1 ring-black/10 aspect-video bg-[#0B0B0D]"
      >
        <video
          ref={videoRef}
          src="/videos/demo-video.mp4"
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover"
        />

        {/* Hover-only Glass Play/Pause Button */}
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? "Pause video" : "Play video"}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-20 h-20 rounded-full glass-light text-white flex items-center justify-center opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300 hover:bg-white/25 cursor-pointer"
        >
          {isPlaying ? (
            <Pause className="w-6 h-6 fill-white/90" />
          ) : (
            <Play className="w-6 h-6 fill-white/90 ml-0.5" />
          )}
        </button>

        {/* Cinematic Bottom Black Fade */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/95 via-black/45 to-transparent z-10" />

        {/* Text Over Black Fade */}
        <div className="pointer-events-none absolute bottom-7 left-7 md:bottom-12 md:left-12 z-20 max-w-md">
          <h3 className="text-white text-2xl md:text-3xl font-medium tracking-tight leading-snug">
            How this actually <br /> Works Video
          </h3>
          <p className="mt-2.5 text-xs md:text-sm text-white/75 leading-relaxed">
            Create the best content for social media right now - bring your
            ideas to life in a creative way.
          </p>
        </div>
      </motion.div>
    </section>
  );
}