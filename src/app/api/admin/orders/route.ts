/* ──────────────────────────────────────────────────────────────
   Admin API Routes – orders, analytics, coupons, users.
   All admin routes require admin session cookie.
   ────────────────────────────────────────────────────────────── */

import { NextRequest, NextResponse } from "next/server";
import {
  getAllOrders,
  updateOrderStatus,
  updatePaymentStatus,
  createOrder,
} from "@/lib/services/order.service";
import type { ApiResponse, OrderStatus, PaymentStatus } from "@/lib/types";

// Helper: check admin session
async function verifyAdmin(req: NextRequest): Promise<string | null> {
  const sessionId = req.cookies.get("admin_session")?.value;
  return sessionId ?? null;
}

export async function GET(req: NextRequest) {
  const adminId = await verifyAdmin(req);
  if (!adminId) {
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  const { searchParams } = req.nextUrl;
  const limit = parseInt(searchParams.get("limit") ?? "50", 10);
  const offset = parseInt(searchParams.get("offset") ?? "0", 10);
  const status = searchParams.get("status") as OrderStatus | null;

  const { orders, count } = await getAllOrders(
    limit,
    offset,
    status ?? undefined,
  );

  return NextResponse.json<ApiResponse>({
    success: true,
    data: { orders, count, limit, offset },
  });
}

export async function PUT(req: NextRequest) {
  const adminId = await verifyAdmin(req);
  if (!adminId) {
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const body = await req.json();
    const { orderId, orderStatus, paymentStatus } = body;

    if (!orderId) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "orderId is required" },
        { status: 400 },
      );
    }

    if (orderStatus) {
      const order = await updateOrderStatus(orderId, orderStatus as OrderStatus);
      return NextResponse.json<ApiResponse>({ success: true, data: order });
    }

    if (paymentStatus) {
      await updatePaymentStatus(orderId, paymentStatus as PaymentStatus);
      return NextResponse.json<ApiResponse>({
        success: true,
        message: "Payment status updated",
      });
    }

    return NextResponse.json<ApiResponse>(
      { success: false, error: "No update field provided" },
      { status: 400 },
    );
  } catch (err) {
    console.error("[Admin] Update order error:", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Failed to update order" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  const adminId = await verifyAdmin(req);
  if (!adminId) {
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const body = await req.json();
    // Admin can manually create orders
    const order = await createOrder(body, body.discount ?? 0, body.couponId ?? null);
    return NextResponse.json<ApiResponse>({ success: true, data: order }, { status: 201 });
  } catch (err) {
    console.error("[Admin] Create order error:", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Failed to create order" },
      { status: 500 },
    );
  }
}
