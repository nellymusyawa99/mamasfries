/* ──────────────────────────────────────────────────────────────
   Coupon Service – validate & manage discount coupons.
   ────────────────────────────────────────────────────────────── */

import { getAdminSupabase } from "@/lib/supabase/admin";
import type { Coupon, DbCoupon } from "@/lib/types";

// ─── Mapper ─────────────────────────────────────────────────

function mapCoupon(row: DbCoupon): Coupon {
  return {
    id: row.id,
    code: row.code,
    description: row.description,
    discountAmount: row.discount_amount,
    minOrderAmount: row.min_order_amount,
    maxUses: row.max_uses,
    currentUses: row.current_uses,
    isActive: row.is_active,
    validFrom: row.valid_from,
    validUntil: row.valid_until,
    createdAt: row.created_at,
  };
}

// ─── Validate ───────────────────────────────────────────────

export async function validateCoupon(
  code: string,
  orderTotal: number,
): Promise<{ valid: boolean; coupon?: Coupon; error?: string }> {
  const db = getAdminSupabase();

  const { data, error } = await db
    .from("coupons")
    .select("*")
    .eq("code", code.toUpperCase())
    .eq("is_active", true)
    .single();

  if (error || !data) {
    return { valid: false, error: "Invalid coupon code" };
  }

  const coupon = mapCoupon(data as DbCoupon);

  // Check expiry
  if (coupon.validUntil && new Date(coupon.validUntil) < new Date()) {
    return { valid: false, error: "Coupon has expired" };
  }

  // Check minimum order
  if (orderTotal < coupon.minOrderAmount) {
    return {
      valid: false,
      error: `Minimum order of Ksh ${coupon.minOrderAmount} required`,
    };
  }

  // Check max uses
  if (coupon.maxUses !== null && coupon.currentUses >= coupon.maxUses) {
    return { valid: false, error: "Coupon has reached maximum uses" };
  }

  return { valid: true, coupon };
}

/** Increment usage count after successful order */
export async function incrementCouponUsage(couponId: string): Promise<void> {
  const db = getAdminSupabase();
  await db.rpc("increment_coupon_uses", { coupon_id: couponId });
  // Fallback if RPC not set up:
  const { data } = await db
    .from("coupons")
    .select("current_uses")
    .eq("id", couponId)
    .single();
  if (data) {
    await db
      .from("coupons")
      .update({ current_uses: (data.current_uses ?? 0) + 1 })
      .eq("id", couponId);
  }
}

// ─── CRUD ───────────────────────────────────────────────────

export async function getAllCoupons(): Promise<Coupon[]> {
  const db = getAdminSupabase();
  const { data } = await db
    .from("coupons")
    .select("*")
    .order("created_at", { ascending: false });
  return (data ?? []).map((r) => mapCoupon(r as DbCoupon));
}

export async function createCoupon(input: {
  code: string;
  description?: string;
  discountAmount: number;
  minOrderAmount?: number;
  maxUses?: number | null;
  isActive?: boolean;
  validUntil?: string | null;
}): Promise<Coupon> {
  const db = getAdminSupabase();
  const { data, error } = await db
    .from("coupons")
    .insert({
      code: input.code.toUpperCase(),
      description: input.description ?? "",
      discount_amount: input.discountAmount,
      min_order_amount: input.minOrderAmount ?? 0,
      max_uses: input.maxUses ?? null,
      is_active: input.isActive ?? true,
      valid_until: input.validUntil ?? null,
    })
    .select()
    .single();

  if (error || !data) throw new Error(error?.message ?? "Failed to create coupon");
  return mapCoupon(data as DbCoupon);
}

export async function updateCouponStatus(
  couponId: string,
  isActive: boolean,
): Promise<void> {
  const db = getAdminSupabase();
  const { error } = await db
    .from("coupons")
    .update({ is_active: isActive })
    .eq("id", couponId);
  if (error) throw new Error(error.message);
}

export async function deleteCoupon(couponId: string): Promise<void> {
  const db = getAdminSupabase();
  const { error } = await db.from("coupons").delete().eq("id", couponId);
  if (error) throw new Error(error.message);
}
