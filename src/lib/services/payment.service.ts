/* ──────────────────────────────────────────────────────────────
   M-Pesa Payment Service – Daraja API integration for STK Push.
   Follows Single Responsibility: only handles M-Pesa logic.
   ────────────────────────────────────────────────────────────── */

import {
  MPESA_ENV,
  MPESA_BASE_URL,
} from "@/lib/constants/site";
import type { MpesaStkPushRequest, MpesaStkPushResponse } from "@/lib/types";

// ─── OAuth Token ────────────────────────────────────────────

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.token;
  }

  const baseUrl = MPESA_BASE_URL[MPESA_ENV.ENVIRONMENT];
  const credentials = Buffer.from(
    `${MPESA_ENV.CONSUMER_KEY}:${MPESA_ENV.CONSUMER_SECRET}`,
  ).toString("base64");

  const res = await fetch(
    `${baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
    {
      method: "GET",
      headers: { Authorization: `Basic ${credentials}` },
    },
  );

  if (!res.ok) {
    throw new Error(`M-Pesa OAuth failed: ${res.statusText}`);
  }

  const data = await res.json();
  cachedToken = {
    token: data.access_token,
    expiresAt: Date.now() + (parseInt(data.expires_in, 10) - 60) * 1000,
  };

  return cachedToken.token;
}

// ─── Timestamp & Password ───────────────────────────────────

function getTimestamp(): string {
  const now = new Date();
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
}

function generatePassword(timestamp: string): string {
  const raw = `${MPESA_ENV.SHORTCODE}${MPESA_ENV.PASSKEY}${timestamp}`;
  return Buffer.from(raw).toString("base64");
}

// ─── STK Push ───────────────────────────────────────────────

export async function initiateStkPush(
  request: MpesaStkPushRequest,
): Promise<MpesaStkPushResponse> {
  const token = await getAccessToken();
  const baseUrl = MPESA_BASE_URL[MPESA_ENV.ENVIRONMENT];
  const timestamp = getTimestamp();
  const password = generatePassword(timestamp);

  const payload = {
    BusinessShortCode: MPESA_ENV.SHORTCODE,
    Password: password,
    Timestamp: timestamp,
    TransactionType: "CustomerPayBillOnline",
    Amount: request.amount,
    PartyA: request.phone,
    PartyB: MPESA_ENV.SHORTCODE,
    PhoneNumber: request.phone,
    CallBackURL: MPESA_ENV.CALLBACK_URL,
    AccountReference: "MAMASFRIES",
    TransactionDesc: `Order ${request.orderNumber}`,

  };

  const res = await fetch(`${baseUrl}/mpesa/stkpush/v1/processrequest`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`STK Push failed: ${err}`);
  }

  return res.json();
}

// ─── Parse Callback ─────────────────────────────────────────

interface MpesaCallbackBody {
  Body: {
    stkCallback: {
      MerchantRequestID: string;
      CheckoutRequestID: string;
      ResultCode: number;
      ResultDesc: string;
      CallbackMetadata?: {
        Item: Array<{ Name: string; Value: string | number }>;
      };
    };
  };
}

export function parseMpesaCallback(body: MpesaCallbackBody) {
  const callback = body.Body.stkCallback;
  const isSuccess = callback.ResultCode === 0;

  let receipt: string | undefined;
  let amount: number | undefined;
  let phone: string | undefined;

  if (isSuccess && callback.CallbackMetadata) {
    for (const item of callback.CallbackMetadata.Item) {
      switch (item.Name) {
        case "MpesaReceiptNumber":
          receipt = String(item.Value);
          break;
        case "Amount":
          amount = Number(item.Value);
          break;
        case "PhoneNumber":
          phone = String(item.Value);
          break;
      }
    }
  }

  return {
    isSuccess,
    resultCode: callback.ResultCode,
    resultDesc: callback.ResultDesc,
    checkoutRequestId: callback.CheckoutRequestID,
    receipt,
    amount,
    phone,
  };
}
