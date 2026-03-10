"use client";

/* ──────────────────────────────────────────────────────────────
   Order / Checkout Page – delivery details, payment selection,
   coupon, note, and order submission. No login required.
   ────────────────────────────────────────────────────────────── */

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Truck,
  Phone,
  CreditCard,
  Banknote,
  Loader2,
  Tag,
  X,
  Minus,
  Plus,
  Clock,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useCartStore } from "@/store/cart-store";
import { formatPrice } from "@/lib/format";
import { APARTMENTS } from "@/lib/constants/delivery";
import { ESTIMATED_PREP_MINUTES } from "@/lib/constants/site";
import type { PaymentMethod } from "@/lib/types";

export default function OrderPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-brand-dark">
          <Loader2 className="h-6 w-6 animate-spin text-brand-yellow" />
        </div>
      }
    >
      <OrderPageContent />
    </Suspense>
  );
}

function OrderPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { items, updateQuantity, removeItem } = useCartStore();
  const subtotal = useCartStore((s) => s.getSubtotal());

  // Form state
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [apartment] = useState("tsavo");
  const [phase, setPhase] = useState("");
  const [houseNumber, setHouseNumber] = useState("");
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("mpesa");

  // Coupon state
  const [couponCode, setCouponCode] = useState(searchParams.get("coupon") ?? "");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const [submitting, setSubmitting] = useState(false);

  // M-Pesa payment waiting state
  const [awaitingPayment, setAwaitingPayment] = useState(false);
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);
  const [paymentCountdown, setPaymentCountdown] = useState(60);

  const total = Math.max(0, subtotal - couponDiscount);
  const currentApartment = APARTMENTS.find((a) => a.id === apartment);

  // Auto-validate coupon from URL
  useEffect(() => {
    if (couponCode && !couponApplied && subtotal > 0) {
      handleApplyCoupon();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
        toast.success(`Coupon applied! Save ${formatPrice(data.data.coupon.discountAmount)}`);
      } else {
        toast.error(data.data?.error ?? "Invalid coupon");
      }
    } catch {
      toast.error("Failed to validate coupon");
    } finally {
      setValidatingCoupon(false);
    }
  };

  // ─── Poll for M-Pesa payment status ────────────────────────
  const pollPaymentStatus = (orderId: string) => {
    setPendingOrderId(orderId);
    setAwaitingPayment(true);
    setPaymentCountdown(60);

    let elapsed = 0;
    const interval = setInterval(async () => {
      elapsed += 3;
      setPaymentCountdown(Math.max(0, 60 - elapsed));

      try {
        const res = await fetch(`/api/orders/${orderId}/payment-status`);
        const data = await res.json();

        if (data.success) {
          const { paymentStatus } = data.data;

          if (paymentStatus === "paid") {
            clearInterval(interval);
            setAwaitingPayment(false);
            useCartStore.getState().clearCart();
            toast.success("Payment received! 🎉");
            router.push(`/order/confirmation/${orderId}`);
            return;
          }

          if (paymentStatus === "failed") {
            clearInterval(interval);
            setAwaitingPayment(false);
            toast.error("Payment was cancelled or failed. You can retry or pay cash on delivery.");
            return;
          }
        }
      } catch {
        // network error — keep polling
      }

      if (elapsed >= 60) {
        clearInterval(interval);
        setAwaitingPayment(false);
        toast.info("Still waiting for payment. Your order is saved — you can pay cash on delivery.");
        useCartStore.getState().clearCart();
        router.push(`/order/confirmation/${orderId}`);
      }
    }, 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }
    if (!phone.trim()) {
      toast.error("Phone number is required");
      return;
    }
    if (!phase) {
      toast.error("Select your phase");
      return;
    }
    if (!houseNumber.trim()) {
      toast.error("House number is required");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerPhone: phone,
          customerName: name || undefined,
          customerEmail: email || undefined,
          deliveryApartment: apartment,
          deliveryPhase: phase,
          deliveryHouseNumber: houseNumber,
          note: note || undefined,
          paymentMethod,
          couponCode: couponApplied ? couponCode : undefined,
          items: items.map((i) => ({
            productId: i.productId,
            productName: i.name,
            quantity: i.quantity,
            unitPrice: i.price,
          })),
        }),
      });

      const data = await res.json();

      if (!data.success) {
        toast.error(data.error ?? "Failed to place order");
        return;
      }

      const orderId = data.data?.id;
      const orderNumber = data.data?.orderNumber;

      // ── Cash on delivery → redirect immediately
      if (paymentMethod === "cash_on_delivery") {
        useCartStore.getState().clearCart();
        router.push(`/order/confirmation/${orderId}`);
        return;
      }

      // ── M-Pesa → initiate STK push then poll
      if (paymentMethod === "mpesa" && orderId) {
        toast.info("Sending M-Pesa prompt to your phone…");

        const stkRes = await fetch("/api/payments/mpesa/stk-push", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phone,
            amount: data.data.total ?? total,
            orderId,
            orderNumber,
          }),
        });

        const stkData = await stkRes.json();

        if (stkData.success) {
          toast.success("Check your phone for the M-Pesa prompt 📱");
          setSubmitting(false);
          pollPaymentStatus(orderId);
          return;
        } else {
          toast.error(
            `M-Pesa failed: ${stkData.error ?? "Unknown error"}. You can pay cash on delivery.`,
          );
          useCartStore.getState().clearCart();
          router.push(`/order/confirmation/${orderId}`);
          return;
        }
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-brand-dark px-4">
        <span className="text-5xl">🍟</span>
        <h1 className="font-[var(--font-display)] text-2xl font-bold text-foreground">
          Your cart is empty
        </h1>
        <p className="text-muted-foreground">Add some items before checking out.</p>
        <Link href="/#menu">
          <Button className="bg-brand-yellow text-brand-dark font-bold hover:bg-brand-yellow/90">
            Browse Menu
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-dark">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-brand-dark/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <Link href="/">
            <Button variant="ghost" size="icon" className="text-muted-foreground">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="font-[var(--font-display)] text-lg font-bold text-foreground">
            Checkout
          </h1>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6 pb-32">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Cart Summary */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-border bg-brand-surface p-4"
          >
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
              🛒 Your Order
            </h2>
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.productId} className="flex items-center gap-3">
                  <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg">
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatPrice(item.price)} each
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      className="flex h-6 w-6 items-center justify-center rounded-full border border-border text-muted-foreground"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-5 text-center text-sm">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      className="flex h-6 w-6 items-center justify-center rounded-full border border-border text-muted-foreground"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <span className="text-sm font-bold text-brand-yellow">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </motion.section>

          {/* Delivery Details */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl border border-border bg-brand-surface p-4"
          >
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
              <Truck className="h-4 w-4 text-brand-yellow" />
              Delivery Details
            </h2>

            <div className="space-y-4">
              <div>
                <Label className="text-xs text-muted-foreground">Apartment</Label>
                <Input
                  value={currentApartment?.label ?? "Tsavo Apartments"}
                  disabled
                  className="mt-1 bg-brand-surface-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-muted-foreground">Phase *</Label>
                  <Select value={phase} onValueChange={(val) => setPhase(val ?? "")}>
                    <SelectTrigger className="mt-1 bg-brand-surface-2">
                      <SelectValue placeholder="Select phase" />
                    </SelectTrigger>
                    <SelectContent className="bg-brand-surface border-border">
                      {currentApartment?.phases.map((p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">House Number *</Label>
                  <Input
                    value={houseNumber}
                    onChange={(e) => setHouseNumber(e.target.value)}
                    placeholder="e.g. A12"
                    className="mt-1 bg-brand-surface-2"
                  />
                </div>
              </div>
            </div>
          </motion.section>

          {/* Contact */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-2xl border border-border bg-brand-surface p-4"
          >
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
              <Phone className="h-4 w-4 text-brand-yellow" />
              Contact Details
            </h2>

            <div className="space-y-4">
              <div>
                <Label className="text-xs text-muted-foreground">Phone Number *</Label>
                <Input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0712 345 678"
                  className="mt-1 bg-brand-surface-2"
                  required
                />
                <p className="mt-1 text-[10px] text-muted-foreground">
                  Used for M-Pesa payment & order updates
                </p>
              </div>

              <div>
                <Label className="text-xs text-muted-foreground">Name (optional)</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="mt-1 bg-brand-surface-2"
                />
              </div>

              <div>
                <Label className="text-xs text-muted-foreground">Email (optional – for receipt)</Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 bg-brand-surface-2"
                />
              </div>
            </div>
          </motion.section>

          {/* Payment Method */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="rounded-2xl border border-border bg-brand-surface p-4"
          >
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
              <CreditCard className="h-4 w-4 text-brand-yellow" />
              Payment Method
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod("mpesa")}
                className={`flex flex-col items-center gap-2 rounded-xl border p-4 transition-all ${
                  paymentMethod === "mpesa"
                    ? "border-brand-green bg-brand-green/10 text-brand-green"
                    : "border-border text-muted-foreground hover:border-brand-yellow/30"
                }`}
              >
                <CreditCard className="h-6 w-6" />
                <span className="text-sm font-medium">M-Pesa</span>
                <span className="text-[10px]">Pay now via STK</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("cash_on_delivery")}
                className={`flex flex-col items-center gap-2 rounded-xl border p-4 transition-all ${
                  paymentMethod === "cash_on_delivery"
                    ? "border-brand-green bg-brand-green/10 text-brand-green"
                    : "border-border text-muted-foreground hover:border-brand-yellow/30"
                }`}
              >
                <Banknote className="h-6 w-6" />
                <span className="text-sm font-medium">Cash</span>
                <span className="text-[10px]">Pay on delivery</span>
              </button>
            </div>
          </motion.section>

          {/* Note */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="rounded-2xl border border-border bg-brand-surface p-4"
          >
            <h2 className="mb-3 text-sm font-semibold text-foreground">
              📝 Order Note (optional)
            </h2>
            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Any special requests or instructions..."
              rows={3}
              className="bg-brand-surface-2"
            />
          </motion.section>

          {/* Coupon */}
          {!couponApplied && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
              className="flex gap-2"
            >
              <Input
                placeholder="Coupon code"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                className="bg-brand-surface"
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleApplyCoupon}
                disabled={validatingCoupon}
                className="border-brand-yellow/30 text-brand-yellow"
              >
                <Tag className="mr-1 h-4 w-4" />
                {validatingCoupon ? "..." : "Apply"}
              </Button>
            </motion.div>
          )}

          {couponApplied && (
            <div className="flex items-center justify-between rounded-xl bg-brand-green/10 px-4 py-3">
              <div className="flex items-center gap-2">
                <Tag className="h-4 w-4 text-brand-green" />
                <span className="text-sm font-medium text-brand-green">
                  {couponCode.toUpperCase()} · -{formatPrice(couponDiscount)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCouponCode("");
                  setCouponDiscount(0);
                  setCouponApplied(false);
                }}
              >
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>
          )}

          {/* Order Total */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="rounded-2xl border border-brand-yellow/20 bg-brand-yellow/5 p-4"
          >
            <div className="space-y-2">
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
              <div className="flex justify-between text-xl font-bold">
                <span>Total</span>
                <span className="text-brand-yellow">{formatPrice(total)}</span>
              </div>
            </div>
          </motion.div>

          {/* Submit */}
          <div className="fixed bottom-0 left-0 right-0 border-t border-border bg-brand-dark/95 backdrop-blur-xl p-4">
            <div className="mx-auto max-w-3xl">
              <Button
                type="submit"
                disabled={submitting || awaitingPayment}
                className="w-full bg-brand-yellow text-brand-dark font-bold hover:bg-brand-yellow/90 text-base py-6"
              >
                {submitting ? (
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : null}
                {submitting
                  ? "Placing Order..."
                  : `Place Order · ${formatPrice(total)}`}
              </Button>
            </div>
          </div>
        </form>
      </main>

      {/* M-Pesa Waiting Overlay */}
      {awaitingPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-sm rounded-2xl border border-border bg-brand-surface p-6 text-center"
          >
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-green/10">
              <Loader2 className="h-8 w-8 animate-spin text-brand-green" />
            </div>
            <h2 className="font-[var(--font-display)] text-xl font-bold text-foreground">
              Waiting for M-Pesa
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Check your phone and enter your M-Pesa PIN to complete the payment.
            </p>
            <div className="mt-4 flex items-center justify-center gap-2 text-brand-yellow">
              <Clock className="h-4 w-4" />
              <span className="text-sm font-medium">{paymentCountdown}s remaining</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setAwaitingPayment(false);
                if (pendingOrderId) {
                  useCartStore.getState().clearCart();
                  router.push(`/order/confirmation/${pendingOrderId}`);
                }
              }}
              className="mt-4 text-xs text-muted-foreground underline hover:text-foreground"
            >
              Skip — I&apos;ll pay cash on delivery
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
