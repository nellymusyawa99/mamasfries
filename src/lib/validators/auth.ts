/* ──────────────────────────────────────────────────────────────
   Zod schemas for authentication.
   ────────────────────────────────────────────────────────────── */

import { z } from "zod";

const phoneRegex = /^(?:254|\+254|0)(7|1)\d{8}$/;

/** Customer login – just phone number */
export const customerLoginSchema = z.object({
  phone: z
    .string()
    .min(1, "Phone number is required")
    .regex(phoneRegex, "Enter a valid Kenyan phone number"),
});

/** Admin login – email + password */
export const adminLoginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

/** Legacy admin login – phone + PIN (kept for backward compat) */
export const adminPhoneLoginSchema = z.object({
  phone: z
    .string()
    .min(1, "Phone number is required")
    .regex(phoneRegex, "Enter a valid Kenyan phone number"),
  pin: z.string().min(4, "PIN must be at least 4 digits").max(6),
});

/** Create admin user */
export const createAdminSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  name: z.string().min(2).max(100),
  password: z.string().min(6, "Password must be at least 6 characters"),
  phone: z
    .string()
    .regex(phoneRegex, "Enter a valid Kenyan phone number")
    .optional(),
  role: z.enum(["admin", "superadmin"]).default("admin"),
});

export type CustomerLoginInput = z.infer<typeof customerLoginSchema>;
export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
export type CreateAdminInput = z.infer<typeof createAdminSchema>;
