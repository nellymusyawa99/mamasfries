/* ──────────────────────────────────────────────────────────────
   Email Service – send receipts & notifications via Resend.
   ────────────────────────────────────────────────────────────── */

import { Resend } from "resend";
import { RESEND_API_KEY, EMAIL_FROM, CURRENCY_SYMBOL } from "@/lib/constants/site";
import type { Order } from "@/lib/types";
import { format } from "date-fns";

const resend = RESEND_API_KEY ? new Resend(RESEND_API_KEY) : null;

function buildReceiptHtml(order: Order): string {
  const formatMoney = (value: number | string | null | undefined) => {
    const amount = Number(value ?? 0);
    return `${CURRENCY_SYMBOL} ${amount.toFixed(2)}`;
  };

  const itemRows = order.items
    .map(
      (item) => `
      <tr style="border-bottom:1px solid #1f1f1f;">
        <td style="padding:12px 14px;">
          <div style="color:#f5f5f5;font-weight:600;font-size:14px;">${item.productName}</div>
          <div style="color:#9ca3af;font-size:12px;">${formatMoney(item.unitPrice)} each</div>
        </td>
        <td style="padding:12px 14px;text-align:center;color:#d1d5db;font-size:14px;">${item.quantity}</td>
        <td style="padding:12px 14px;text-align:right;font-weight:600;color:#f5f5f5;font-size:14px;">${formatMoney(item.totalPrice)}</td>
      </tr>`,
    )
    .join("");

  return `
  <!DOCTYPE html>
  <html>
  <head><meta charset="utf-8"></head>
  <body style="margin:0;padding:0;background:#060606;color:#f5f5f5;font-family:'Helvetica Neue',Arial,sans-serif;">
    <div style="max-width:560px;margin:0 auto;padding:32px 20px;">
      <div style="position:relative;border:1px solid #1f1f1f;border-radius:18px;overflow:hidden;background:#0c0c0c;box-shadow:0 20px 40px rgba(0,0,0,0.35);">
        <div style="padding:22px 24px 18px;border-bottom:1px solid #1f1f1f;background:#0c0c0c;">
          <p style="margin:0;color:#9ca3af;font-size:12px;letter-spacing:1.6px;text-transform:uppercase;">Mama's Fries</p>
          <h1 style="margin:8px 0 4px;font-size:24px;font-weight:800;color:#facc15;">Order Receipt</h1>
          <div style="display:flex;flex-wrap:wrap;gap:8px 10px;color:#d1d5db;font-size:13px;margin-top:8px;">
            <span style="display:inline-flex;align-items:center;gap:8px;padding:8px 12px;border-radius:9999px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.06);">Order #${order.orderNumber}</span>
            <span style="display:inline-flex;align-items:center;gap:8px;padding:8px 12px;border-radius:9999px;background:rgba(34,197,94,0.08);border:1px solid rgba(34,197,94,0.25);color:#34d399;">${order.orderStatus.replace(/_/g, " ")}</span>
            <span style="display:inline-flex;align-items:center;gap:8px;padding:8px 12px;border-radius:9999px;background:rgba(250,204,21,0.1);border:1px solid rgba(250,204,21,0.25);color:#facc15;">${format(new Date(order.createdAt), "MMM dd, yyyy h:mm a")}</span>
          </div>
        </div>

        <div style="padding:22px 24px 18px;">
          <div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start;">
            <div>
              <p style="margin:0;color:#9ca3af;font-size:12px;letter-spacing:1.4px;text-transform:uppercase;">Payment</p>
              <p style="margin:6px 0 0;font-size:16px;font-weight:700;color:#f5f5f5;">${order.paymentMethod === "mpesa" ? "M-Pesa" : "Cash on Delivery"}${order.mpesaReceiptNumber ? ` · ${order.mpesaReceiptNumber}` : ""}</p>
            </div>
            <div style="text-align:right;">
              <p style="margin:0;color:#9ca3af;font-size:12px;letter-spacing:1.4px;text-transform:uppercase;">Total</p>
              <p style="margin:6px 0 0;font-size:20px;font-weight:800;color:#facc15;">${formatMoney(order.total)}</p>
            </div>
          </div>

          <table style="width:100%;border-collapse:collapse;margin:18px 0 10px;">
            <thead>
              <tr style="background:rgba(255,255,255,0.03);border:1px solid #1f1f1f;">
                <th style="text-align:left;padding:10px 14px;color:#9ca3af;font-size:12px;letter-spacing:1.2px;text-transform:uppercase;">Item</th>
                <th style="text-align:center;padding:10px 14px;color:#9ca3af;font-size:12px;letter-spacing:1.2px;text-transform:uppercase;">Qty</th>
                <th style="text-align:right;padding:10px 14px;color:#9ca3af;font-size:12px;letter-spacing:1.2px;text-transform:uppercase;">Total</th>
              </tr>
            </thead>
            <tbody>${itemRows}</tbody>
          </table>

          <div style="border:1px solid #1f1f1f;border-radius:12px;padding:14px 16px;background:rgba(255,255,255,0.02);">
            <div style="display:flex;justify-content:space-between;margin-bottom:8px;color:#d1d5db;font-size:14px;">
              <span>Subtotal</span>
              <span>${formatMoney(order.subtotal)}</span>
            </div>
            ${order.discount > 0 ? `<div style="display:flex;justify-content:space-between;margin-bottom:8px;color:#34d399;font-size:14px;"><span>Discount</span><span>- ${formatMoney(order.discount)}</span></div>` : ""}
            <div style="height:1px;background:#1f1f1f;margin:10px 0;"></div>
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:16px;font-weight:800;color:#facc15;">
              <span>Total Due</span>
              <span>${formatMoney(order.total)}</span>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr;gap:12px;margin-top:18px;">
            <div style="border:1px solid #1f1f1f;border-radius:12px;padding:14px 16px;background:rgba(255,255,255,0.02);">
              <p style="margin:0;color:#9ca3af;font-size:12px;letter-spacing:1.4px;text-transform:uppercase;">Delivery</p>
              <p style="margin:8px 0 0;font-size:15px;font-weight:600;color:#f5f5f5;">${order.deliveryApartment.charAt(0).toUpperCase() + order.deliveryApartment.slice(1)} Apartments</p>
              <p style="margin:4px 0 0;font-size:14px;color:#d1d5db;">${order.deliveryPhase} · House ${order.deliveryHouseNumber}</p>
            </div>
            ${order.note ? `<div style="border:1px solid #1f1f1f;border-radius:12px;padding:14px 16px;background:rgba(255,255,255,0.02);"><p style="margin:0;color:#9ca3af;font-size:12px;letter-spacing:1.4px;text-transform:uppercase;">Customer note</p><p style="margin:8px 0 0;font-size:14px;color:#d1d5db;">${order.note}</p></div>` : ""}
          </div>
        </div>

        <div style="padding:14px 18px;border-top:1px solid #1f1f1f;background:rgba(255,255,255,0.02);text-align:center;color:#9ca3af;font-size:13px;">
          Thank you for choosing Mama's Fries. We appreciate you! 🍟
        </div>
      </div>
    </div>
  </body>
  </html>`;
}

export async function sendReceiptEmail(order: Order): Promise<boolean> {
  if (!order.customerEmail || !resend) return false;

  try {
    await resend.emails.send({
      from: EMAIL_FROM,
      to: order.customerEmail,
      subject: `Your Order Receipt – ${order.orderNumber} | Mama's Fries`,
      html: buildReceiptHtml(order),
    });
    return true;
  } catch (err) {
    console.error("[Email] Failed to send receipt:", err);
    return false;
  }
}

/** Re-export for receipt page (downloadable HTML) */
export { buildReceiptHtml };
