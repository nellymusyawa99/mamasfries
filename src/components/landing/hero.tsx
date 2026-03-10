"use client";

/* ──────────────────────────────────────────────────────────────
   Hero Section – Ken Burns slideshow background with bold
   fast-food CTA. Yellow / Red / Black. Mouth-watering.
   ────────────────────────────────────────────────────────────── */

import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const heroSlides = [
  { src: "/fries.png", alt: "Golden crispy fries" },
  { src: "/sausages.jpg", alt: "Juicy grilled sausages" },
  { src: "/chicken.jpg", alt: "Marinated chicken" },
  { src: "/embe.png", alt: "Fresh embe juice" },
];

const kenburnsClasses = [
  "animate-kenburns-1",
  "animate-kenburns-2",
  "animate-kenburns-3",
  "animate-kenburns-1",
];

export function Hero() {
  const [current, setCurrent] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  // Auto-rotate slides
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative flex min-h-[100svh] items-center justify-center overflow-hidden"
    >
      {/* Background slideshow with Ken Burns */}
      <AnimatePresence mode="popLayout">
        <motion.div
          key={current}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          <div className={`absolute inset-0 ${kenburnsClasses[current]}`}>
            <Image
              src={heroSlides[current].src}
              alt={heroSlides[current].alt}
              fill
              className="object-cover"
              sizes="100vw"
              priority
            />
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/65" />

      {/* Bottom yellow accent line */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-brand-yellow" />

      {/* Grain texture */}
      <div className="absolute inset-0 bg-grain opacity-30" />

      {/* Main content */}
      <motion.div
        style={{ y, opacity }}
        className="relative z-10 mx-auto max-w-5xl px-4 text-center"
      >
        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="font-[var(--font-display)] text-6xl font-black leading-[0.95] tracking-tight sm:text-8xl lg:text-9xl"
        >
          <span className="text-brand-yellow drop-shadow-[0_4px_24px_rgba(250,204,21,0.3)]">
            MAMA&apos;S
          </span>
          <br />
          <span className="text-white">FRIES</span>
        </motion.h1>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="mx-auto mt-5 max-w-xl text-lg font-medium text-white/80 sm:text-xl"
        >
          Golden Crispy. Always Fresh.
          <br />
          <span className="text-brand-yellow font-bold">
            Fries • Sausages • Combos • Fresh Juices
          </span>
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.0 }}
          className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center"
        >
          <Link href="/#menu">
            <Button
              size="lg"
              className="group animate-pulse-yellow w-full bg-brand-yellow text-black font-extrabold text-lg hover:bg-brand-yellow-light sm:w-auto px-10 py-7 rounded-full"
            >
              🍟 Order Now
              <ChevronRight className="ml-1 h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
        </motion.div>

        {/* Price teasers */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3, duration: 0.6 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-4 text-sm"
        >
          {[
            { label: "Fries", price: "Ksh 140" },
            { label: "Combos", price: "Ksh 190" },
            { label: "Fresh Juice", price: "Ksh 70" },
          ].map((item, i) => (
            <span
              key={i}
              className="rounded-full bg-black/40 border border-brand-yellow/30 px-4 py-2 text-white/90"
            >
              {item.label} from{" "}
              <span className="font-extrabold text-brand-yellow">{item.price}</span>
            </span>
          ))}
        </motion.div>
      </motion.div>

      {/* Slide indicator dots */}
      <div className="absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 gap-2">
        {heroSlides.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`h-2 rounded-full transition-all duration-300 ${
              i === current
                ? "w-8 bg-brand-yellow"
                : "w-2 bg-white/40 hover:bg-white/60"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
