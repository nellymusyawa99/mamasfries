/* ──────────────────────────────────────────────────────────────
   POST /api/payments/mpesa/stk-push – Initiate M-Pesa STK Push.
   ────────────────────────────────────────────────────────────── */

import { NextRequest, NextResponse } from "next/server";
import { initiateStkPush } from "@/lib/services/payment.service";
import { normalizePhone } from "@/lib/validators/order";
import { getAdminSupabase } from "@/lib/supabase/admin";
import type { ApiResponse } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { phone, amount, orderId, orderNumber } = body;

    if (!phone || !amount || !orderId || !orderNumber) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Missing required fields" },
        { status: 400 },
      );
    }

    const normalizedPhone = normalizePhone(phone);

    const result = await initiateStkPush({
      phone: normalizedPhone,
      amount,
      orderId,
      orderNumber,
    });

    if (result.ResponseCode === "0") {
      // Save CheckoutRequestID to order for callback matching
      const db = getAdminSupabase();
      await db
        .from("orders")
        .update({ mpesa_checkout_request_id: result.CheckoutRequestID })
        .eq("id", orderId)
        .then(({ error }) => {
          if (error) console.error("[STK] Failed to save CheckoutRequestID:", error.message);
        });

      return NextResponse.json<ApiResponse>({
        success: true,
        data: {
          checkoutRequestId: result.CheckoutRequestID,
          message: result.CustomerMessage,
        },
      });
    }

    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: result.ResponseDescription ?? "STK Push failed",
      },
      { status: 400 },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[API] STK Push error:", message);
    return NextResponse.json<ApiResponse>(
      { success: false, error: message },
      { status: 500 },
    );
  }
}
