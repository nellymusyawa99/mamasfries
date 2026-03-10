"use client";

/* ──────────────────────────────────────────────────────────────
   MenuSection – Food grid + Drinks section. Scroll animated.
   Yellow / Red / Black fast-food theme.
   ────────────────────────────────────────────────────────────── */

import { motion } from "framer-motion";
import { FOOD_MENU, DRINKS_MENU } from "@/lib/constants/menu";
import { MenuCard } from "./menu-card";
import { AnimatedSection } from "@/components/shared/animated-section";

export function MenuSection() {
  return (
    <section id="menu" className="relative py-20 sm:py-28">
      {/* Subtle yellow glow at top */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-brand-yellow/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <AnimatedSection animation="zoom" className="mb-14 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border-2 border-brand-yellow bg-brand-yellow/10 px-5 py-2">
            <span>🍟</span>
            <span className="text-sm font-bold uppercase tracking-widest text-brand-yellow">
              Our Menu
            </span>
          </div>
          <h2 className="font-[var(--font-display)] text-4xl font-black text-white sm:text-6xl">
            What&apos;s{" "}
            <span className="text-brand-yellow">Cooking</span>
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-brand-muted text-lg">
            Fresh, hot, and made with love. Every order is prepared fresh when you order.
          </p>
        </AnimatedSection>

        {/* ─── FOOD GRID ─── */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.1 } },
          }}
          className="grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:gap-6"
        >
          {FOOD_MENU.map((product, i) => (
            <MenuCard key={product.id} product={product} index={i} />
          ))}
        </motion.div>

        {/* ─── DRINKS SECTION ─── */}
        <div className="mt-20">
          <AnimatedSection animation="fade-left" className="mb-10 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border-2 border-brand-red bg-brand-red/10 px-5 py-2">
              <span>🥤</span>
              <span className="text-sm font-bold uppercase tracking-widest text-brand-red">
                Fresh Juices
              </span>
            </div>
            <h3 className="font-[var(--font-display)] text-3xl font-black text-white sm:text-5xl">
              Cool <span className="text-brand-red">Drinks</span>
            </h3>
            <p className="mx-auto mt-3 max-w-md text-brand-muted">
              Wash it down with our freshly made juices — Embe or Ukwaju.
            </p>
          </AnimatedSection>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.12 } },
            }}
            className="mx-auto grid max-w-2xl grid-cols-2 gap-4 lg:gap-6"
          >
            {DRINKS_MENU.map((product, i) => (
              <MenuCard key={product.id} product={product} index={i} />
            ))}
          </motion.div>
        </div>

        {/* ─── DEAL CALLOUT ─── */}
        <AnimatedSection animation="scale-up" delay={0.2} className="mt-16">
          <div className="mx-auto max-w-2xl overflow-hidden rounded-2xl border-2 border-brand-yellow bg-brand-yellow/5 p-6 text-center sm:p-8">
            <span className="text-3xl sm:text-4xl">🎉</span>
            <h3 className="mt-3 font-[var(--font-display)] text-xl font-black text-brand-yellow sm:text-2xl">
              Special Deal
            </h3>
            <p className="mt-2 text-sm text-brand-muted sm:text-base">
              Buy 2 fries and 2 sausages (Ksh 380) — use code{" "}
              <span className="font-black text-brand-red bg-brand-red/10 px-2 py-0.5 rounded">MAMA30</span>{" "}
              to pay only{" "}
              <span className="font-black text-brand-yellow text-lg">Ksh 350</span>!
            </p>
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
}
