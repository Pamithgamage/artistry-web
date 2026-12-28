"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

export default function CreatorCardsSection() {
  const router = useRouter();

  const handleCardClick = (title: string) => {
    if (title === "Brand Identity Designer") {
      router.push("/brand-identity-designer");
      return;
    }
    if (title === "Social Media Designer") {
      router.push("/social-media-designer");
      return;
    }
    if (title === "Packaging Designer") {
      router.push("/packaging-designer");
      return;
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-6 md:px-10 pt-24 pb-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="text-center mb-14"
      >
        <h2 className="text-3xl md:text-4xl font-medium tracking-tight text-neutral-900 leading-[1.18]">
          Creator is now right in <br /> your hands
        </h2>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:h-[500px]">
        {/* Left Column */}
        <div className="md:col-span-3 flex flex-col gap-4 h-full">
          <motion.button
            type="button"
            onClick={() => handleCardClick("Brand Identity Designer")}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            whileHover={{ y: -4 }}
            className="relative flex-1 min-h-[290px] rounded-3xl overflow-hidden text-left group cursor-pointer shadow-sm hover:shadow-[0_24px_50px_rgba(0,0,0,0.16)] transition-all duration-500 ring-1 ring-inset ring-white/15"
          >
            <img
              src="/images/brand-card.jpg"
              alt="Brand Identity Designer"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/30 to-black/35" />

            <div className="relative z-10 p-6 h-full flex flex-col justify-between">
              <div>
                <h3 className="text-white text-xl font-medium tracking-tight leading-snug">
                  Brand Identity <br /> Designer
                </h3>
                <p className="mt-3 text-xs text-white/75 leading-relaxed max-w-[210px]">
                  Get your brand identity designed exactly the way you want -
                  easily and with a creative outcome.
                </p>
              </div>

              <div className="self-end w-9 h-9 rounded-full glass-light flex items-center justify-center text-white opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </div>
          </motion.button>

          <div className="hidden md:grid grid-cols-12 gap-4 h-20">
            <div className="col-span-2 rounded-2xl bg-[#ECEAE4] border border-black/[0.04]" />
            <div className="col-span-10 rounded-2xl bg-[#ECEAE4] border border-black/[0.04]" />
          </div>
        </div>

        {/* Middle Column */}
        <motion.button
          type="button"
          onClick={() => handleCardClick("Social Media Designer")}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          whileHover={{ y: -4 }}
          className="md:col-span-6 relative min-h-[340px] h-full rounded-3xl overflow-hidden text-left group cursor-pointer shadow-sm hover:shadow-[0_24px_50px_rgba(0,0,0,0.16)] transition-all duration-500 ring-1 ring-inset ring-white/15"
        >
          <img
            src="/images/social-card.jpg"
            alt="Social Media Designer"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/30 to-black/35" />

          <div className="relative z-10 p-7 h-full flex flex-col justify-between">
            <div>
              <h3 className="text-white text-xl md:text-2xl font-medium tracking-tight leading-snug">
                Social Media <br /> Designer
              </h3>
              <p className="mt-3 text-xs md:text-sm text-white/75 leading-relaxed max-w-xs">
                Create the best content for social media right now - bring your
                ideas to life in a creative way.
              </p>
            </div>

            <div className="self-end w-10 h-10 rounded-full glass-light flex items-center justify-center text-white opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
        </motion.button>

        {/* Right Column */}
        <div className="md:col-span-3 flex flex-col gap-4 h-full">
          <div className="hidden md:block h-20 w-24 rounded-2xl bg-[#ECEAE4] border border-black/[0.04]" />

          <motion.button
            type="button"
            onClick={() => handleCardClick("Packaging Designer")}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            whileHover={{ y: -4 }}
            className="relative flex-1 min-h-[290px] rounded-3xl overflow-hidden text-left group cursor-pointer shadow-sm hover:shadow-[0_24px_50px_rgba(0,0,0,0.16)] transition-all duration-500 ring-1 ring-inset ring-white/15"
          >
            <img
              src="/images/video-card.jpg"
              alt="Packaging Designer"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/30 to-black/35" />

            <div className="relative z-10 p-6 h-full flex flex-col justify-between">
              <div>
                <h3 className="text-white text-xl font-medium tracking-tight leading-snug">
                  Packaging <br /> Designer
                </h3>
                <p className="mt-3 text-xs text-white/75 leading-relaxed max-w-[200px]">
                  Elevate your product with beautifully crafted packaging. Experience creativity, quality, and design - everything you need, all in one place.
                </p>
              </div>

              <div className="self-end w-9 h-9 rounded-full glass-light flex items-center justify-center text-white opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </div>
          </motion.button>
        </div>
      </div>
    </section>
  );
}