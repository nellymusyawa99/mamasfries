/* ──────────────────────────────────────────────────────────────
   GET /api/receipts/[orderId] – Returns receipt as HTML
   for printing / download.
   ────────────────────────────────────────────────────────────── */

import { NextRequest, NextResponse } from "next/server";
import { getOrderById } from "@/lib/services/order.service";
import { buildReceiptHtml } from "@/lib/services/email.service";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> },
) {
  try {
    const { orderId } = await params;
    const order = await getOrderById(orderId);

    if (!order) {
      return new NextResponse("Order not found", { status: 404 });
    }

    const html = buildReceiptHtml(order);

    return new NextResponse(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
      },
    });
  } catch (err) {
    console.error("[API] Receipt error:", err);
    return new NextResponse("Failed to generate receipt", { status: 500 });
  }
}
