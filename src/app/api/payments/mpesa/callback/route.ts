/* ──────────────────────────────────────────────────────────────
   POST /api/payments/mpesa/callback – M-Pesa payment callback.
   Called by Safaricom after STK Push result.
   ────────────────────────────────────────────────────────────── */

import { NextRequest, NextResponse } from "next/server";
import { parseMpesaCallback } from "@/lib/services/payment.service";
import { updatePaymentStatus } from "@/lib/services/order.service";
import { getAdminSupabase } from "@/lib/supabase/admin";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    console.log("[M-Pesa Callback]", JSON.stringify(body, null, 2));

    const result = parseMpesaCallback(body);
    const db = getAdminSupabase();

    // Match order by CheckoutRequestID (saved when STK push was initiated)
    const { data: orders } = await db
      .from("orders")
      .select("id")
      .eq("mpesa_checkout_request_id", result.checkoutRequestId)
      .limit(1);

    if (!orders || orders.length === 0) {
      console.warn("[M-Pesa] No order found for CheckoutRequestID:", result.checkoutRequestId);
      return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
    }

    const orderId = orders[0].id;

    if (result.isSuccess && result.receipt) {
      await updatePaymentStatus(orderId, "paid", result.receipt);
      console.log("[M-Pesa] Payment confirmed for order:", orderId, "receipt:", result.receipt);
    } else {
      // Payment was cancelled or failed — mark as failed
      await updatePaymentStatus(orderId, "failed");
      console.warn("[M-Pesa] Payment failed for order:", orderId, result.resultDesc);
    }

    // Safaricom expects a success response
    return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
  } catch (err) {
    console.error("[M-Pesa Callback] Error:", err);
    return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
  }
}
