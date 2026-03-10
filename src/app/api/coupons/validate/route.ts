/* ──────────────────────────────────────────────────────────────
   POST /api/coupons/validate – Validate a coupon code.
   ────────────────────────────────────────────────────────────── */

import { NextRequest, NextResponse } from "next/server";
import { validateCoupon } from "@/lib/services/coupon.service";
import { validateCouponSchema } from "@/lib/validators/coupon";
import type { ApiResponse } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = validateCouponSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "Invalid input",
        },
        { status: 400 },
      );
    }

    const result = await validateCoupon(parsed.data.code, parsed.data.orderTotal);

    return NextResponse.json<ApiResponse>({
      success: true,
      data: result,
    });
  } catch (err) {
    console.error("[API] Validate coupon error:", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Failed to validate coupon" },
      { status: 500 },
    );
  }
}
