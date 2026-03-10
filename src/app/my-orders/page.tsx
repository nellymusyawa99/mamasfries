"use client";

/* ──────────────────────────────────────────────────────────────
   My Orders Page – customer views past orders by phone number.
   No traditional auth – just phone-based lookup.
   ────────────────────────────────────────────────────────────── */

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Phone,
  Search,
  Loader2,
  Package,
  Clock,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  formatPrice,
  formatDate,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_COLORS,
  PAYMENT_METHOD_LABELS,
} from "@/lib/format";
import type { Order } from "@/lib/types";

export default function MyOrdersPage() {
  const [phone, setPhone] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/orders?phone=${encodeURIComponent(phone)}`);
      const data = await res.json();
      if (data.success) {
        setOrders(data.data ?? []);
      }
    } catch {
      // silently fail
    } finally {
      setLoading(false);
      setSearched(true);
    }
  };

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
          <h1 className="font-[var(--font-display)] text-lg font-bold">My Orders</h1>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        {/* Phone search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="rounded-2xl border border-border bg-brand-surface p-6 text-center">
            <Phone className="mx-auto mb-3 h-8 w-8 text-brand-yellow" />
            <h2 className="font-[var(--font-display)] text-xl font-bold">
              Find Your Orders
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Enter the phone number you used to place your orders
            </p>
            <form onSubmit={handleSearch} className="mt-4 flex gap-2">
              <Input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0712 345 678"
                className="bg-brand-surface-2 text-center"
              />
              <Button
                type="submit"
                disabled={loading}
                className="bg-brand-yellow text-brand-dark font-bold hover:bg-brand-yellow/90"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
              </Button>
            </form>
          </div>
        </motion.div>

        {/* Order detail view */}
        <AnimatePresence mode="wait">
          {selectedOrder ? (
            <motion.div
              key="detail"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <button
                onClick={() => setSelectedOrder(null)}
                className="mb-4 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" /> Back to orders
              </button>

              <div className="rounded-2xl border border-border bg-brand-surface p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">ORDER</p>
                    <p className="font-[var(--font-display)] text-lg font-bold text-brand-yellow">
                      {selectedOrder.orderNumber}
                    </p>
                  </div>
                  <Badge className={ORDER_STATUS_COLORS[selectedOrder.orderStatus]}>
                    {ORDER_STATUS_LABELS[selectedOrder.orderStatus]}
                  </Badge>
                </div>

                <p className="mt-2 text-xs text-muted-foreground">
                  {formatDate(selectedOrder.createdAt)}
                </p>

                <Separator className="my-4 bg-border" />

                <div className="space-y-3">
                  {selectedOrder.items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span>
                        {item.productName}{" "}
                        <span className="text-muted-foreground">× {item.quantity}</span>
                      </span>
                      <span className="font-medium">{formatPrice(item.totalPrice)}</span>
                    </div>
                  ))}
                </div>

                <Separator className="my-4 bg-border" />

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span>{formatPrice(selectedOrder.subtotal)}</span>
                  </div>
                  {selectedOrder.discount > 0 && (
                    <div className="flex justify-between text-brand-green">
                      <span>Discount</span>
                      <span>-{formatPrice(selectedOrder.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-brand-yellow">
                    <span>Total</span>
                    <span>{formatPrice(selectedOrder.total)}</span>
                  </div>
                </div>

                <Separator className="my-4 bg-border" />

                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>
                    <span className="font-medium text-foreground">Delivery:</span>{" "}
                    {selectedOrder.deliveryPhase}, House {selectedOrder.deliveryHouseNumber}
                  </p>
                  <p>
                    <span className="font-medium text-foreground">Payment:</span>{" "}
                    {PAYMENT_METHOD_LABELS[selectedOrder.paymentMethod]} ·{" "}
                    <span className="capitalize">{selectedOrder.paymentStatus}</span>
                  </p>
                  {selectedOrder.note && (
                    <p>
                      <span className="font-medium text-foreground">Note:</span>{" "}
                      {selectedOrder.note}
                    </p>
                  )}
                </div>

                <a
                  href={`/api/receipts/${selectedOrder.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 block"
                >
                  <Button
                    variant="outline"
                    className="w-full border-brand-yellow/30 text-brand-yellow"
                  >
                    View Receipt
                  </Button>
                </a>
              </div>
            </motion.div>
          ) : (
            <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {/* Orders list */}
              {searched && orders.length === 0 && (
                <div className="py-12 text-center">
                  <Package className="mx-auto mb-3 h-12 w-12 text-muted-foreground/30" />
                  <p className="text-muted-foreground">No orders found for this number</p>
                  <Link href="/#menu" className="mt-3 inline-block">
                    <Button
                      variant="outline"
                      className="border-brand-yellow/30 text-brand-yellow"
                    >
                      Place Your First Order
                    </Button>
                  </Link>
                </div>
              )}

              <div className="space-y-3">
                {orders.map((order, i) => (
                  <motion.button
                    key={order.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => setSelectedOrder(order)}
                    className="w-full rounded-2xl border border-border bg-brand-surface p-4 text-left transition-colors hover:border-brand-yellow/30"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-[var(--font-display)] text-sm font-bold text-brand-yellow">
                          {order.orderNumber}
                        </p>
                        <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {formatDate(order.createdAt)}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="text-sm font-bold">{formatPrice(order.total)}</p>
                          <Badge
                            variant="secondary"
                            className={`text-[10px] ${ORDER_STATUS_COLORS[order.orderStatus]}`}
                          >
                            {ORDER_STATUS_LABELS[order.orderStatus]}
                          </Badge>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {order.items.map((i) => i.productName).join(", ")}
                    </p>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
