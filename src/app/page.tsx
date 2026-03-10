"use client";

import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/landing/hero";
import { MenuSection } from "@/components/landing/menu-section";
import { ComingSoon } from "@/components/landing/coming-soon";
import { WhatsAppSection, WhatsAppFab } from "@/components/landing/whatsapp-cta";
import { CartDrawer } from "@/components/order/cart-drawer";
import { AnimatedSection } from "@/components/shared/animated-section";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

/* ──────────────────────────────────────────────────────────────
   Scrolling Marquee Banner
   ────────────────────────────────────────────────────────────── */
function MarqueeBanner() {
  const items = [
    "🍟 GOLDEN CRISPY FRIES",
    "🔥 ALWAYS FRESH",
    "🌶️ SEASONED TO PERFECTION",
    "🥤 FRESH JUICES",
    "🍗 CHICKEN COMING SOON",
    "💛 ORDER NOW",
  ];
  const repeated = [...items, ...items];

  return (
    <div className="overflow-hidden bg-brand-yellow py-3 w-full">
      <div className="animate-marquee flex w-max whitespace-nowrap">
        {repeated.map((item, i) => (
          <span
            key={i}
            className="mx-8 text-sm font-black uppercase tracking-widest text-black"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────
   Features / Why Choose Us strip
   ────────────────────────────────────────────────────────────── */
function FeaturesStrip() {
  const features = [
    {
      emoji: "🔥",
      title: "Always Hot",
      description: "Freshly prepared when you order",
    },
    {
      emoji: "⏱️",
      title: "15 Min Delivery",
      description: "Fast delivery to your door",
    },
    {
      emoji: "📍",
      title: "Tsavo Apartments",
      description: "Delivering to all 4 phases",
    },
    {
      emoji: "🚀",
      title: "Free Delivery",
      description: "No extra delivery charges",
    },
  ];

  return (
    <section className="py-14 sm:py-20 bg-brand-surface">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-8">
          {features.map((feature, i) => (
            <AnimatedSection
              key={i}
              animation="scale-up"
              delay={i * 0.1}
              className="text-center"
            >
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-surface-2 border border-brand-yellow/10 text-2xl">
                {feature.emoji}
              </div>
              <h3 className="font-[var(--font-display)] text-sm font-black text-white sm:text-base">
                {feature.title}
              </h3>
              <p className="mt-1 text-[11px] text-brand-muted sm:text-sm">
                {feature.description}
              </p>
            </AnimatedSection>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────
   Spotlight / Featured section with big image
   ────────────────────────────────────────────────────────────── */
function SpotlightSection() {
  return (
    <section className="py-16 sm:py-28 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
          {/* Image side */}
          <AnimatedSection animation="fade-right">
            <div className="relative aspect-square max-w-md mx-auto lg:mx-0 overflow-hidden rounded-3xl border-2 border-brand-yellow/20">
              <Image
                src="/fries.png"
                alt="Mama's signature golden fries"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              {/* Corner accents */}
              <div className="absolute bottom-0 right-0 w-20 h-20 bg-brand-yellow rounded-tl-3xl" />
              <div className="absolute top-0 left-0 w-14 h-14 bg-brand-red rounded-br-3xl" />
            </div>
          </AnimatedSection>

          {/* Text side */}
          <AnimatedSection animation="fade-left" delay={0.2}>
            <span className="inline-block rounded-full bg-brand-red/10 border border-brand-red/30 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-brand-red">
              🍟 Our Signature
            </span>
            <h2 className="mt-4 font-[var(--font-display)] text-3xl font-black text-white sm:text-5xl lg:text-6xl leading-[1.05]">
              Golden Crispy
              <br />
              <span className="text-brand-yellow">Fries</span>
            </h2>
            <p className="mt-4 text-base text-brand-muted leading-relaxed sm:text-lg">
              Our fries are double-fried to perfection — crispy on the outside,
              fluffy on the inside. Seasoned with our secret spice blend or
              served classic with a pinch of salt. Every bite is golden.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <div className="flex text-brand-yellow text-lg">
                ⭐⭐⭐⭐⭐
              </div>
              <span className="text-sm font-bold text-brand-muted">
                Loved by 500+ customers
              </span>
            </div>
            <div className="mt-6">
              <Link href="/order">
                <Button
                  size="lg"
                  className="bg-brand-yellow text-black font-black text-base rounded-full px-8 py-6 hover:bg-brand-yellow-light transition-all"
                >
                  🍟 Order Fries Now
                </Button>
              </Link>
            </div>
          </AnimatedSection>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────
   Drinks Spotlight – embe & ukwaju (2-col on mobile too)
   ────────────────────────────────────────────────────────────── */
function DrinksSpotlight() {
  const drinks = [
    {
      src: "/embe.png",
      alt: "Embe mango juice",
      name: "Embe Juice",
      desc: "Sweet, cold, refreshing mango goodness",
      price: "Ksh 70",
      borderColor: "border-brand-yellow/20",
      nameColor: "text-brand-yellow",
    },
    {
      src: "/ukwaju.png",
      alt: "Ukwaju tamarind juice",
      name: "Ukwaju Juice",
      desc: "Tangy tamarind — the perfect thirst quencher",
      price: "Ksh 70",
      borderColor: "border-brand-red/20",
      nameColor: "text-brand-red",
    },
  ];

  return (
    <section className="py-14 sm:py-24 bg-brand-surface overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AnimatedSection animation="blur" className="text-center mb-10">
          <h2 className="font-[var(--font-display)] text-3xl font-black text-white sm:text-5xl">
            Wash It Down With{" "}
            <span className="text-brand-red">Fresh Juice</span>
          </h2>
        </AnimatedSection>

        <div className="grid grid-cols-2 gap-4 max-w-3xl mx-auto sm:gap-6">
          {drinks.map((drink, i) => (
            <AnimatedSection
              key={drink.name}
              animation={i === 0 ? "fade-right" : "fade-left"}
              delay={i * 0.1}
            >
              <motion.div
                whileHover={{ y: -6 }}
                className={`relative overflow-hidden rounded-2xl border-2 ${drink.borderColor} bg-brand-surface-2 p-4 sm:p-6 text-center`}
              >
                <div className="relative mx-auto mb-3 h-32 w-32 sm:h-48 sm:w-48">
                  <Image
                    src={drink.src}
                    alt={drink.alt}
                    fill
                    className="object-contain"
                    sizes="(max-width: 640px) 128px, 200px"
                  />
                </div>
                <h3 className={`font-[var(--font-display)] text-lg font-black sm:text-2xl ${drink.nameColor}`}>
                  {drink.name}
                </h3>
                <p className="mt-1 text-[11px] text-brand-muted sm:text-sm">
                  {drink.desc}
                </p>
                <span className="mt-2 inline-block font-[var(--font-display)] text-lg font-black text-white sm:text-xl">
                  {drink.price}
                </span>
              </motion.div>
            </AnimatedSection>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────
   CTA Banner – full-width with strong call to action
   ────────────────────────────────────────────────────────────── */
function CtaBanner() {
  return (
    <section className="relative py-16 sm:py-24 overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0">
        <Image
          src="/chicken1.jpg"
          alt="Food background"
          fill
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-black/70" />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl px-4 text-center">
        <AnimatedSection animation="zoom">
          <h2 className="font-[var(--font-display)] text-3xl font-black text-white sm:text-6xl">
            Hungry?{" "}
            <span className="text-brand-yellow">Let&apos;s Fix That.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-base text-white/70 sm:text-lg">
            From our kitchen to your door in 15 minutes. Hot, fresh, and
            absolutely delicious.
          </p>
          <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link href="/#menu">
              <Button
                size="lg"
                className="animate-pulse-yellow bg-brand-yellow text-black font-black text-lg rounded-full px-10 py-7 hover:bg-brand-yellow-light"
              >
                🍟 Order Now
              </Button>
            </Link>
            <Link href="#menu">
              <Button
                size="lg"
                variant="outline"
                className="border-2 border-brand-red text-white font-bold text-lg rounded-full px-10 py-7 hover:bg-brand-red hover:text-white"
              >
                Browse Menu
              </Button>
            </Link>
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────
   HOME PAGE – combines all sections
   ────────────────────────────────────────────────────────────── */
export default function HomePage() {
  return (
    <>
      <Header />
      <CartDrawer />
      <WhatsAppFab />

      <main className="overflow-x-hidden">
        <Hero />
        <MarqueeBanner />
        <FeaturesStrip />
        <SpotlightSection />
        <MenuSection />
        <DrinksSpotlight />
        <ComingSoon />
        <CtaBanner />
        <WhatsAppSection />
      </main>

      <Footer />
    </>
  );
}
