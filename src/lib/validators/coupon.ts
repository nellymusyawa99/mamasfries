/* ──────────────────────────────────────────────────────────────
   Zod schemas for coupon validation.
   ────────────────────────────────────────────────────────────── */

import { z } from "zod";

export const validateCouponSchema = z.object({
  code: z.string().min(1, "Coupon code is required").toUpperCase(),
  orderTotal: z.number().int().min(0),
});

export const createCouponSchema = z.object({
  code: z.string().min(2).max(20).toUpperCase(),
  description: z.string().max(200).optional(),
  discountAmount: z.number().int().min(1),
  minOrderAmount: z.number().int().min(0).default(0),
  maxUses: z.number().int().min(1).nullable().default(null),
  isActive: z.boolean().default(true),
  validUntil: z.string().datetime().nullable().default(null),
});

export type ValidateCouponInput = z.infer<typeof validateCouponSchema>;
export type CreateCouponInput = z.infer<typeof createCouponSchema>;
