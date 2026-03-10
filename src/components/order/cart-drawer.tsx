"use client";

/* ──────────────────────────────────────────────────────────────
   CartDrawer – slide-out cart panel from the right.
   Shows items, coupon input, totals, and checkout CTA.
   ────────────────────────────────────────────────────────────── */

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Minus, Plus, Trash2, ShoppingBag, Tag, X } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useCartStore } from "@/store/cart-store";
import { formatPrice } from "@/lib/format";
import { toast } from "sonner";

export function CartDrawer() {
  const { items, isOpen, closeCart, updateQuantity, removeItem, clearCart } =
    useCartStore();
  const subtotal = useCartStore((s) => s.getSubtotal());
  const totalItems = useCartStore((s) => s.getTotalItems());

  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const total = Math.max(0, subtotal - couponDiscount);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setValidatingCoupon(true);

    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponCode, orderTotal: subtotal }),
      });
      const data = await res.json();

      if (data.success && data.data?.valid) {
        setCouponDiscount(data.data.coupon.discountAmount);
        setCouponApplied(true);
        toast.success(`Coupon applied! You save ${formatPrice(data.data.coupon.discountAmount)}`);
      } else {
        toast.error(data.data?.error ?? "Invalid coupon");
      }
    } catch {
      toast.error("Failed to validate coupon");
    } finally {
      setValidatingCoupon(false);
    }
  };

  const removeCoupon = () => {
    setCouponCode("");
    setCouponDiscount(0);
    setCouponApplied(false);
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && closeCart()}>
      <SheetContent className="flex w-full flex-col border-border bg-brand-dark sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2 text-foreground">
            <ShoppingBag className="h-5 w-5 text-brand-yellow" />
            Your Cart
            {totalItems > 0 && (
              <span className="rounded-full bg-brand-yellow px-2 py-0.5 text-xs font-bold text-brand-dark">
                {totalItems}
              </span>
            )}
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4">
            <ShoppingBag className="h-16 w-16 text-muted-foreground/30" />
            <p className="text-muted-foreground">Your cart is empty</p>
            <Button
              variant="outline"
              onClick={closeCart}
              className="border-brand-yellow/30 text-brand-yellow"
            >
              Browse Menu
            </Button>
          </div>
        ) : (
          <>
            {/* Items list */}
            <div className="flex-1 overflow-y-auto py-4">
              <AnimatePresence mode="popLayout">
                {items.map((item) => (
                  <motion.div
                    key={item.productId}
                    layout
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="mb-3 flex gap-3 rounded-xl border border-border bg-brand-surface p-3"
                  >
                    <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg">
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        className="object-cover"
                        sizes="64px"
                      />
                    </div>
                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between">
                        <h4 className="text-sm font-medium text-foreground">
                          {item.name}
                        </h4>
                        <button
                          onClick={() => removeItem(item.productId)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      {item.variant && (
                        <span className="text-[10px] uppercase text-muted-foreground">
                          {item.variant}
                        </span>
                      )}
                      <div className="mt-auto flex items-center justify-between">
                        <span className="text-sm font-bold text-brand-yellow">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              updateQuantity(item.productId, item.quantity - 1)
                            }
                            className="flex h-6 w-6 items-center justify-center rounded-full border border-border text-muted-foreground hover:border-brand-yellow hover:text-brand-yellow"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-5 text-center text-sm font-medium">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(item.productId, item.quantity + 1)
                            }
                            className="flex h-6 w-6 items-center justify-center rounded-full border border-border text-muted-foreground hover:border-brand-yellow hover:text-brand-yellow"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <Separator className="bg-border" />

            {/* Coupon input */}
            <div className="py-3">
              {couponApplied ? (
                <div className="flex items-center justify-between rounded-lg bg-brand-green/10 px-3 py-2">
                  <div className="flex items-center gap-2">
                    <Tag className="h-4 w-4 text-brand-green" />
                    <span className="text-sm font-medium text-brand-green">
                      {couponCode.toUpperCase()} · -{formatPrice(couponDiscount)}
                    </span>
                  </div>
                  <button onClick={removeCoupon}>
                    <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Input
                    placeholder="Coupon code"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="bg-brand-surface text-sm"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleApplyCoupon}
                    disabled={validatingCoupon}
                    className="border-brand-yellow/30 text-brand-yellow"
                  >
                    {validatingCoupon ? "..." : "Apply"}
                  </Button>
                </div>
              )}
            </div>

            {/* Totals */}
            <div className="space-y-2 py-3">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-sm text-brand-green">
                  <span>Discount</span>
                  <span>-{formatPrice(couponDiscount)}</span>
                </div>
              )}
              <Separator className="bg-border" />
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-brand-yellow">{formatPrice(total)}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2 pb-2">
              <Link href={`/order${couponApplied ? `?coupon=${couponCode}` : ""}`} onClick={closeCart}>
                <Button className="w-full bg-brand-yellow text-brand-dark font-bold hover:bg-brand-yellow/90 text-base py-6">
                  Checkout · {formatPrice(total)}
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearCart}
                className="w-full text-muted-foreground hover:text-destructive"
              >
                Clear Cart
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
