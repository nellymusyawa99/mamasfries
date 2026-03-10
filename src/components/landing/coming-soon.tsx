"use client";

/* ──────────────────────────────────────────────────────────────
   ComingSoon – Chicken coming soon with flashy parallax and
   pulsing animation. Yellow / Red / Black theme.
   ────────────────────────────────────────────────────────────── */

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { AnimatedSection } from "@/components/shared/animated-section";

export function ComingSoon() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const imgY = useTransform(scrollYProgress, [0, 1], [-60, 60]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.15, 1, 1.15]);

  return (
    <section
      ref={sectionRef}
      id="coming-soon"
      className="relative overflow-hidden py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border-2 border-brand-red/30">
          {/* Background image with parallax */}
          <motion.div style={{ y: imgY, scale }} className="absolute inset-0">
            <Image
              src="/chicken.jpg"
              alt="Marinated chicken coming soon"
              fill
              className="object-cover"
              sizes="100vw"
              priority
            />
          </motion.div>

          {/* Dark overlay with red tint */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/50" />

          {/* Red accent lines */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-brand-red" />
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-brand-yellow" />

          {/* Content */}
          <div className="relative flex min-h-[420px] flex-col items-center justify-center px-6 py-16 text-center sm:min-h-[520px]">
            <AnimatedSection animation="zoom">
              {/* Pulsing badge */}
              <motion.div
                animate={{
                  boxShadow: [
                    "0 0 20px rgba(220,38,38,0.2)",
                    "0 0 50px rgba(220,38,38,0.4)",
                    "0 0 20px rgba(220,38,38,0.2)",
                  ],
                }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="mb-6 inline-flex items-center gap-2 rounded-full border-2 border-brand-red bg-brand-red/20 px-6 py-3"
              >
                <span className="text-lg animate-bounce">🍗</span>
                <span className="text-sm font-black uppercase tracking-widest text-white">
                  Coming Soon
                </span>
                <span className="text-lg">🔥</span>
              </motion.div>

              <h2 className="font-[var(--font-display)] text-5xl font-black text-white sm:text-7xl lg:text-8xl">
                Marinated
                <br />
                <span className="text-brand-yellow drop-shadow-[0_4px_24px_rgba(250,204,21,0.3)]">
                  Chicken
                </span>
              </h2>

              <p className="mx-auto mt-5 max-w-md text-base text-white/70 sm:text-lg">
                Tender, juicy, marinated to perfection in our signature blend of
                spices. Something incredible is coming to the menu.
              </p>

              {/* Animated fire dots */}
              <div className="mt-8 flex items-center justify-center gap-3">
                {[0, 0.2, 0.4, 0.6, 0.8].map((delay) => (
                  <motion.div
                    key={delay}
                    animate={{
                      scale: [1, 1.5, 1],
                      opacity: [0.4, 1, 0.4],
                    }}
                    transition={{ repeat: Infinity, duration: 1.2, delay }}
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      background: delay < 0.4 ? "#FACC15" : "#DC2626",
                    }}
                  />
                ))}
              </div>
            </AnimatedSection>
          </div>
        </div>
      </div>
    </section>
  );
}
