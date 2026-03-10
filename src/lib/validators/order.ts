/* ──────────────────────────────────────────────────────────────
   Zod schemas for order validation – used in both API routes
   and client-side form validation.
   ────────────────────────────────────────────────────────────── */

import { z } from "zod";
import { APARTMENT_IDS } from "@/lib/constants/delivery";

/** Kenyan phone: 07XXXXXXXX or 01XXXXXXXX or 254XXXXXXXXX */
const phoneRegex = /^(?:254|\+254|0)(7|1)\d{8}$/;

export const phoneSchema = z
  .string()
  .min(1, "Phone number is required")
  .regex(phoneRegex, "Enter a valid Kenyan phone number");

/** Normalise to 254XXXXXXXXX format for M-Pesa */
export function normalizePhone(phone: string): string {
  const cleaned = phone.replace(/[\s\-+]/g, "");
  if (cleaned.startsWith("0")) return `254${cleaned.slice(1)}`;
  if (cleaned.startsWith("+254")) return cleaned.slice(1);
  if (cleaned.startsWith("254")) return cleaned;
  return cleaned;
}

const orderItemSchema = z.object({
  productId: z.string().min(1),
  productName: z.string().min(1),
  quantity: z.number().int().min(1).max(50),
  unitPrice: z.number().int().min(0),
});

export const createOrderSchema = z.object({
  customerPhone: phoneSchema,
  customerName: z.string().max(100).optional(),
  customerEmail: z.string().email().optional().or(z.literal("")),
  deliveryApartment: z.enum(APARTMENT_IDS as [string, ...string[]]),
  deliveryPhase: z.string().min(1, "Select a phase"),
  deliveryHouseNumber: z.string().min(1, "House number is required"),
  note: z.string().max(500).optional(),
  paymentMethod: z.enum(["mpesa", "cash_on_delivery"]),
  couponCode: z.string().optional(),
  items: z.array(orderItemSchema).min(1, "Add at least one item"),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

/** Schema for admin updating order status */
export const updateOrderStatusSchema = z.object({
  orderId: z.string().min(1),
  orderStatus: z.enum([
    "pending",
    "confirmed",
    "preparing",
    "ready",
    "out_for_delivery",
    "delivered",
    "cancelled",
  ]),
});

export const updatePaymentStatusSchema = z.object({
  orderId: z.string().min(1),
  paymentStatus: z.enum(["pending", "paid", "failed"]),
});
