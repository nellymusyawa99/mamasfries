"use client";

/* ──────────────────────────────────────────────────────────────
   WhatsApp CTA – floating button + section for ordering via
   WhatsApp. Yellow / Red / Black fast-food theme.
   ────────────────────────────────────────────────────────────── */

import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { WHATSAPP_NUMBER } from "@/lib/constants/site";
import { useCartStore } from "@/store/cart-store";
import { AnimatedSection } from "@/components/shared/animated-section";

function buildWhatsAppMessage(
  items: { name: string; quantity: number; price: number }[],
): string {
  if (items.length === 0) {
    return "Hi! I'd like to place an order from Mama's Fries.";
  }

  const lines = items.map(
    (i) => `• ${i.name} x${i.quantity} — Ksh ${i.price * i.quantity}`,
  );
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);

  return `Hi! I'd like to order:\n\n${lines.join("\n")}\n\nTotal: Ksh ${total}\n\nPlease confirm my order. 🍟`;
}

export function WhatsAppFab() {
  const [visible, setVisible] = useState(false);
  const items = useCartStore((s) => s.items);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const message = buildWhatsAppMessage(
    items.map((i) => ({ name: i.name, quantity: i.quantity, price: i.price })),
  );
  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  return (
    <AnimatePresence>
      {visible && (
        <motion.a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-brand-green shadow-lg shadow-brand-green/30"
          aria-label="Order via WhatsApp"
        >
          <MessageCircle className="h-6 w-6 text-white" fill="white" />
        </motion.a>
      )}
    </AnimatePresence>
  );
}

export function WhatsAppSection() {
  const message = "Hi! I'd like to place an order from Mama's Fries.";
  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AnimatedSection animation="flip">
          <div className="relative overflow-hidden rounded-3xl border-2 border-brand-yellow bg-brand-dark p-8 text-center sm:p-12">
            {/* Corner accents */}
            <div className="absolute top-0 left-0 w-20 h-20 bg-brand-yellow/10 rounded-br-full" />
            <div className="absolute bottom-0 right-0 w-20 h-20 bg-brand-red/10 rounded-tl-full" />

            <div className="relative z-10">
              <span className="text-5xl">💬</span>
              <h2 className="mt-4 font-[var(--font-display)] text-3xl font-black text-white sm:text-4xl">
                Prefer <span className="text-brand-yellow">WhatsApp</span>?
              </h2>
              <p className="mx-auto mt-3 max-w-md text-brand-muted text-lg">
                Send us your order directly on WhatsApp. Quick, easy, and personal.
              </p>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-green px-8 py-4 font-bold text-white text-lg transition-all hover:scale-105 hover:shadow-lg hover:shadow-brand-green/20"
              >
                <MessageCircle className="h-5 w-5" />
                Order on WhatsApp
              </a>
            </div>
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
}
