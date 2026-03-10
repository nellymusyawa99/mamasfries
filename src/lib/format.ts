/* ──────────────────────────────────────────────────────────────
   Format utilities – centralised formatting functions (DRY).
   ────────────────────────────────────────────────────────────── */

import { CURRENCY_SYMBOL } from "@/lib/constants/site";
import { format as fnsFormat } from "date-fns";

/** Format price: 140 → "Ksh 140" */
export function formatPrice(amount: number): string {
  return `${CURRENCY_SYMBOL} ${amount.toLocaleString()}`;
}

/** Format date: ISO string → "Mar 10, 2026 2:30 PM" */
export function formatDate(dateStr: string): string {
  return fnsFormat(new Date(dateStr), "MMM dd, yyyy h:mm a");
}

/** Format short date: ISO string → "Mar 10" */
export function formatShortDate(dateStr: string): string {
  return fnsFormat(new Date(dateStr), "MMM dd");
}

/** Format phone for display: 254712345678 → "0712 345 678" */
export function formatPhone(phone: string): string {
  const cleaned = phone.replace(/^254/, "0");
  return cleaned.replace(/(\d{4})(\d{3})(\d{3})/, "$1 $2 $3");
}

/** Order status display label */
export const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  preparing: "Preparing",
  ready: "Ready",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

/** Order status color */
export const ORDER_STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-500/20 text-yellow-400",
  confirmed: "bg-blue-500/20 text-blue-400",
  preparing: "bg-orange-500/20 text-orange-400",
  ready: "bg-green-500/20 text-green-400",
  out_for_delivery: "bg-emerald-500/20 text-emerald-400",
  delivered: "bg-green-600/20 text-green-300",
  cancelled: "bg-red-500/20 text-red-400",
};

/** Payment method labels */
export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  mpesa: "M-Pesa",
  cash_on_delivery: "Cash on Delivery",
};
