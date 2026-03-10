/* ──────────────────────────────────────────────────────────────
   Order Confirmation Page – shows receipt with download option.
   ────────────────────────────────────────────────────────────── */

import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, Download, Home, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { getOrderById } from "@/lib/services/order.service";
import { formatPrice, formatDate, PAYMENT_METHOD_LABELS } from "@/lib/format";
import { ESTIMATED_PREP_MINUTES } from "@/lib/constants/site";

interface ConfirmationPageProps {
  params: Promise<{ orderId: string }>;
}

export default async function ConfirmationPage({ params }: ConfirmationPageProps) {
  const { orderId } = await params;
  const order = await getOrderById(orderId);

  if (!order) notFound();

  return (
    <div className="min-h-screen bg-brand-dark">
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="text-center">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-brand-green/10 backdrop-blur-sm">
            <CheckCircle2 className="h-10 w-10 text-brand-green" />
          </div>
          <h1 className="font-[var(--font-display)] text-3xl font-bold tracking-tight text-foreground">
            Order confirmed
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            We&apos;re already firing up the oil. Expect your fries soon.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-border/50 bg-brand-surface px-4 py-2 text-sm text-foreground shadow-sm">
              <Receipt className="h-4 w-4 text-brand-yellow" />
              #{order.orderNumber}
            </div>
            <div className="inline-flex items-center gap-2 rounded-full bg-brand-yellow/10 px-4 py-2 text-sm text-brand-yellow">
              <Clock className="h-4 w-4" />
              ETA ~{ESTIMATED_PREP_MINUTES} minutes
            </div>
            <div className="inline-flex items-center gap-2 rounded-full bg-brand-green/10 px-4 py-2 text-sm text-brand-green">
              {formatDate(order.createdAt)}
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[2fr,1fr]">
          <section className="rounded-2xl border border-border bg-brand-surface p-6 shadow-lg shadow-black/20">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Receipt</p>
                <p className="font-[var(--font-display)] text-xl font-semibold text-foreground">
                  {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span className="rounded-full bg-brand-yellow/15 px-4 py-2 font-medium text-brand-yellow">
                  {formatPrice(order.total)}
                </span>
                <span className="rounded-full bg-border/40 px-3 py-2 text-muted-foreground">
                  Status: {order.orderStatus.replace(/_/g, " ")}
                </span>
              </div>
            </div>

            <div className="mt-6 overflow-hidden rounded-xl border border-border">
              <div className="grid grid-cols-[1fr_auto_auto] bg-white/5 px-4 py-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                <span>Item</span>
                <span>Qty</span>
                <span className="text-right">Total</span>
              </div>
              <div className="divide-y divide-border/60">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-[1fr_auto_auto] items-center px-4 py-3 text-sm text-foreground"
                  >
                    <div className="leading-tight">
                      <p className="font-medium">{item.productName}</p>
                      <p className="text-xs text-muted-foreground">{formatPrice(item.unitPrice)} each</p>
                    </div>
                    <span className="text-center text-muted-foreground">{item.quantity}</span>
                    <span className="text-right font-medium">{formatPrice(item.totalPrice)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 space-y-3 text-sm">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex items-center justify-between text-brand-green">
                  <span>Discount applied</span>
                  <span>-{formatPrice(order.discount)}</span>
                </div>
              )}
              <Separator className="my-2 bg-border" />
              <div className="flex items-center justify-between text-lg font-semibold text-brand-yellow">
                <span>Total paid</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>

            {order.note && (
              <div className="mt-6 rounded-xl border border-border bg-white/5 p-4 text-sm">
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Customer note</p>
                <p className="mt-2 text-foreground">{order.note}</p>
              </div>
            )}
          </section>

          <section className="flex flex-col gap-4 rounded-2xl border border-border bg-brand-surface p-6 shadow-lg shadow-black/20">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Delivery</p>
              <p className="text-base font-medium text-foreground">
                {order.deliveryApartment.charAt(0).toUpperCase() + order.deliveryApartment.slice(1)} Apartments
              </p>
              <p className="text-sm text-muted-foreground">
                {order.deliveryPhase} · House {order.deliveryHouseNumber}
              </p>
            </div>

            <Separator className="bg-border" />

            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Payment</span>
                <span className="font-medium text-foreground">
                  {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                  {order.mpesaReceiptNumber ? ` · ${order.mpesaReceiptNumber}` : ""}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Placed</span>
                <span>{formatDate(order.createdAt)}</span>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-white/5 p-4 text-sm">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">What happens next</p>
              <ul className="mt-3 space-y-2 text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-brand-green" />
                  We confirm your M-Pesa and start cooking.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-brand-yellow" />
                  You get a knock when your rider is outside.
                </li>
              </ul>
            </div>

            <div className="mt-auto space-y-3">
              <a
                href={`/api/receipts/${order.id}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button
                  variant="outline"
                  className="w-full border-brand-yellow/40 bg-brand-surface text-brand-yellow hover:bg-brand-yellow/10"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download Receipt
                </Button>
              </a>
              <Link href="/">
                <Button className="w-full bg-brand-yellow text-brand-dark font-semibold shadow-lg shadow-brand-yellow/30 hover:bg-brand-yellow/90">
                  <Home className="mr-2 h-4 w-4" />
                  Back to Home
                </Button>
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
