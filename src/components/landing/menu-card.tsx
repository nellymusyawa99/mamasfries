"use client";

/* ──────────────────────────────────────────────────────────────
   MenuCard – product card with add-to-cart + quantity stepper.
   Yellow / Red / Black fast-food theme. Mobile-first.
   ────────────────────────────────────────────────────────────── */

import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cart-store";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";

interface MenuCardProps {
  product: Product;
  index: number;
}

export function MenuCard({ product, index }: MenuCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const items = useCartStore((s) => s.items);

  const cartItem = items.find((i) => i.productId === product.id);
  const quantity = cartItem?.quantity ?? 0;

  const handleAdd = () => {
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      variant: product.variant,
      imageUrl: product.imageUrl,
    });
  };

  const handleIncrement = () => {
    updateQuantity(product.id, quantity + 1);
  };

  const handleDecrement = () => {
    updateQuantity(product.id, quantity - 1);
  };

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 40, scale: 0.95 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: {
            duration: 0.5,
            delay: index * 0.08,
            ease: [0.22, 1, 0.36, 1],
          },
        },
      }}
      whileHover={{ y: -6, transition: { duration: 0.25 } }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border-2 border-brand-yellow/10 bg-brand-surface hover:border-brand-yellow/40 transition-all duration-300"
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-brand-surface-2">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />
        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300" />

        {/* Variant badge */}
        {product.variant && (
          <span className="absolute top-2 left-2 rounded-full bg-brand-red px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
            {product.variant}
          </span>
        )}

        {/* Category badge for drinks */}
        {product.category === "drink" && (
          <span className="absolute top-2 left-2 rounded-full bg-brand-yellow px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-black">
            Fresh Juice
          </span>
        )}

        {/* Combo badge */}
        {product.category === "combo" && (
          <span className="absolute top-2 left-2 rounded-full bg-brand-red px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
            Combo Deal
          </span>
        )}

        {/* Quantity indicator on image */}
        <AnimatePresence>
          {quantity > 0 && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-brand-yellow text-xs font-black text-black"
            >
              {quantity}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col gap-1 p-3 sm:p-4">
        <h3 className="font-[var(--font-display)] text-sm font-extrabold text-white sm:text-base leading-tight">
          {product.name}
        </h3>
        <p className="line-clamp-2 text-[11px] text-brand-muted sm:text-xs">
          {product.description}
        </p>

        {/* Price + Cart Controls */}
        <div className="mt-auto flex items-center justify-between pt-2 sm:pt-3 border-t border-brand-yellow/10">
          <span className="font-[var(--font-display)] text-lg font-black text-brand-yellow sm:text-xl">
            {formatPrice(product.price)}
          </span>

          <AnimatePresence mode="wait" initial={false}>
            {quantity === 0 ? (
              /* Add to cart button */
              <motion.div
                key="add"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Button
                  size="sm"
                  onClick={handleAdd}
                  className="rounded-full bg-brand-red text-white hover:bg-brand-red-light h-8 px-3 sm:h-9 sm:px-4 text-xs sm:text-sm font-bold"
                >
                  <ShoppingCart className="h-3.5 w-3.5 mr-1" />
                  <span>Add</span>
                </Button>
              </motion.div>
            ) : (
              /* Quantity stepper */
              <motion.div
                key="stepper"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-0 rounded-full border-2 border-brand-yellow bg-brand-surface-2 overflow-hidden"
              >
                <button
                  onClick={handleDecrement}
                  className="flex h-8 w-8 items-center justify-center text-brand-yellow hover:bg-brand-yellow/10 transition-colors active:scale-90"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="flex h-8 w-6 items-center justify-center text-sm font-black text-brand-yellow">
                  {quantity}
                </span>
                <button
                  onClick={handleIncrement}
                  className="flex h-8 w-8 items-center justify-center text-brand-yellow hover:bg-brand-yellow/10 transition-colors active:scale-90"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
