/* ──────────────────────────────────────────────────────────────
   GET /api/orders/[orderId]/payment-status
   Polled by the client while waiting for M-Pesa payment.
   ────────────────────────────────────────────────────────────── */

import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/admin";
import type { ApiResponse } from "@/lib/types";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> },
) {
  try {
    const { orderId } = await params;
    const db = getAdminSupabase();

    const { data, error } = await db
      .from("orders")
      .select("payment_status, order_status")
      .eq("id", orderId)
      .single();

    if (error || !data) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Order not found" },
        { status: 404 },
      );
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      data: {
        paymentStatus: data.payment_status,
        orderStatus: data.order_status,
      },
    });
  } catch {
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Failed to check payment status" },
      { status: 500 },
    );
  }
}
