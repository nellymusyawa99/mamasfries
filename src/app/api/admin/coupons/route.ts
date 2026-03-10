/* ──────────────────────────────────────────────────────────────
   Admin Coupons API – CRUD for coupons.
   ────────────────────────────────────────────────────────────── */

import { NextRequest, NextResponse } from "next/server";
import {
  getAllCoupons,
  createCoupon,
  updateCouponStatus,
  deleteCoupon,
} from "@/lib/services/coupon.service";
import { createCouponSchema } from "@/lib/validators/coupon";
import type { ApiResponse } from "@/lib/types";

function verifyAdmin(req: NextRequest): boolean {
  return !!req.cookies.get("admin_session")?.value;
}

export async function GET(req: NextRequest) {
  if (!verifyAdmin(req)) {
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  const coupons = await getAllCoupons();
  return NextResponse.json<ApiResponse>({ success: true, data: coupons });
}

export async function POST(req: NextRequest) {
  if (!verifyAdmin(req)) {
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const body = await req.json();
    const parsed = createCouponSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: parsed.error.issues[0]?.message },
        { status: 400 },
      );
    }

    const coupon = await createCoupon(parsed.data);
    return NextResponse.json<ApiResponse>(
      { success: true, data: coupon },
      { status: 201 },
    );
  } catch (err) {
    console.error("[Admin] Create coupon error:", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Failed to create coupon" },
      { status: 500 },
    );
  }
}

export async function PUT(req: NextRequest) {
  if (!verifyAdmin(req)) {
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const { couponId, isActive } = await req.json();
    await updateCouponStatus(couponId, isActive);
    return NextResponse.json<ApiResponse>({ success: true, message: "Updated" });
  } catch (err) {
    console.error("[Admin] Update coupon error:", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Failed to update coupon" },
      { status: 500 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!verifyAdmin(req)) {
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const { couponId } = await req.json();
    await deleteCoupon(couponId);
    return NextResponse.json<ApiResponse>({ success: true, message: "Deleted" });
  } catch (err) {
    console.error("[Admin] Delete coupon error:", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Failed to delete coupon" },
      { status: 500 },
    );
  }
}
