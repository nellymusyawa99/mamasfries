/* ──────────────────────────────────────────────────────────────
   POST /api/orders – Create a new order.
   GET  /api/orders?phone=... – Get orders by phone number.
   ────────────────────────────────────────────────────────────── */

import { NextRequest, NextResponse } from "next/server";
import { createOrder, getOrdersByPhone } from "@/lib/services/order.service";
import { validateCoupon, incrementCouponUsage } from "@/lib/services/coupon.service";
import { sendReceiptEmail } from "@/lib/services/email.service";
import { createOrderSchema } from "@/lib/validators/order";
import type { ApiResponse, Order } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: parsed.error.issues.map((e) => e.message).join(", "),
        },
        { status: 400 },
      );
    }

    const input = parsed.data;
    let discount = 0;
    let couponId: string | null = null;

    // Validate coupon if provided
    if (input.couponCode) {
      const subtotal = input.items.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0,
      );
      const result = await validateCoupon(input.couponCode, subtotal);
      if (result.valid && result.coupon) {
        discount = result.coupon.discountAmount;
        couponId = result.coupon.id;
      }
    }

    const order = await createOrder(input, discount, couponId);

    // Increment coupon usage
    if (couponId) {
      await incrementCouponUsage(couponId).catch(console.error);
    }

    // Send receipt email (fire & forget)
    if (order.customerEmail) {
      sendReceiptEmail(order).catch(console.error);
    }

    return NextResponse.json<ApiResponse<Order>>(
      { success: true, data: order },
      { status: 201 },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[API] Create order error:", message, err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: message },
      { status: 500 },
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const phone = req.nextUrl.searchParams.get("phone");

    if (!phone) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Phone parameter is required" },
        { status: 400 },
      );
    }

    const orders = await getOrdersByPhone(phone);

    return NextResponse.json<ApiResponse<Order[]>>({
      success: true,
      data: orders,
    });
  } catch (err) {
    console.error("[API] Get orders error:", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Failed to fetch orders" },
      { status: 500 },
    );
  }
}
