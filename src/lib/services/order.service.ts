/* ──────────────────────────────────────────────────────────────
   Order Service – all order-related business logic.
   Follows Single Responsibility: only handles orders.
   ────────────────────────────────────────────────────────────── */

import { getAdminSupabase } from "@/lib/supabase/admin";
import type {
  Order,
  OrderItem,
  OrderStatus,
  PaymentStatus,
} from "@/lib/types";
import type { CreateOrderInput } from "@/lib/validators/order";
import { normalizePhone } from "@/lib/validators/order";

// ─── Mappers (DRY: centralised snake_case → camelCase) ──────
// Accept `any` row from Supabase (no generated types) and cast internally.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapOrder(row: any, items: OrderItem[] = []): Order {
  return {
    id: row.id,
    orderNumber: row.order_number,
    customerPhone: row.customer_phone,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    deliveryApartment: row.delivery_apartment,
    deliveryPhase: row.delivery_phase,
    deliveryHouseNumber: row.delivery_house_number,
    note: row.note,
    subtotal: row.subtotal,
    discount: row.discount,
    total: row.total,
    couponId: row.coupon_id,
    paymentMethod: row.payment_method as Order["paymentMethod"],
    paymentStatus: row.payment_status as PaymentStatus,
    orderStatus: row.order_status as OrderStatus,
    mpesaReceiptNumber: row.mpesa_receipt_number,
    createdBy: row.created_by as Order["createdBy"],
    items,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapOrderItem(row: any): OrderItem {
  return {
    id: row.id,
    orderId: row.order_id,
    productId: row.product_id,
    productName: row.product_name,
    quantity: row.quantity,
    unitPrice: row.unit_price,
    totalPrice: row.total_price,
  };
}

// ─── Generate Order Number ──────────────────────────────────

async function generateOrderNumber(): Promise<string> {
  const db = getAdminSupabase();
  // Get the highest existing order number
  const { data } = await db
    .from("orders")
    .select("order_number")
    .order("created_at", { ascending: false })
    .limit(1);

  let nextNum = 1001; // start from 1001
  if (data && data.length > 0) {
    const last = parseInt(data[0].order_number, 10);
    if (!isNaN(last)) nextNum = last + 1;
  }

  return String(nextNum);
}

// ─── Public API ─────────────────────────────────────────────

export async function createOrder(
  input: CreateOrderInput,
  discount: number = 0,
  couponId: string | null = null,
): Promise<Order> {
  const db = getAdminSupabase();
  const phone = normalizePhone(input.customerPhone);

  const subtotal = input.items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );
  const total = Math.max(0, subtotal - discount);
  const orderNumber = await generateOrderNumber();

  const { data: orderRow, error: orderErr } = await db
    .from("orders")
    .insert({
      order_number: orderNumber,
      customer_phone: phone,
      customer_name: input.customerName || null,
      customer_email: input.customerEmail || null,
      delivery_apartment: input.deliveryApartment,
      delivery_phase: input.deliveryPhase,
      delivery_house_number: input.deliveryHouseNumber,
      note: input.note || null,
      subtotal,
      discount,
      total,
      coupon_id: couponId,
      payment_method: input.paymentMethod,
      payment_status: "pending",
      order_status: "pending",
      created_by: "customer",
    })
    .select()
    .single();

  if (orderErr || !orderRow) {
    throw new Error(orderErr?.message ?? "Failed to create order");
  }

  // Insert order items
  const itemRows = input.items.map((item) => ({
    order_id: orderRow.id,
    product_id: item.productId,
    product_name: item.productName,
    quantity: item.quantity,
    unit_price: item.unitPrice,
    total_price: item.unitPrice * item.quantity,
  }));

  const { data: itemsData, error: itemsErr } = await db
    .from("order_items")
    .insert(itemRows)
    .select();

  if (itemsErr) {
    throw new Error(itemsErr.message);
  }

  const items = (itemsData ?? []).map(mapOrderItem);
  return mapOrder(orderRow, items);
}

export async function getOrderById(orderId: string): Promise<Order | null> {
  const db = getAdminSupabase();

  const { data: orderRow, error } = await db
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .single();

  if (error || !orderRow) return null;

  const { data: itemRows } = await db
    .from("order_items")
    .select("*")
    .eq("order_id", orderId);

  const items = (itemRows ?? []).map(mapOrderItem);
  return mapOrder(orderRow, items);
}

export async function getOrdersByPhone(phone: string): Promise<Order[]> {
  const db = getAdminSupabase();
  const normalised = normalizePhone(phone);

  const { data: orderRows, error } = await db
    .from("orders")
    .select("*")
    .eq("customer_phone", normalised)
    .order("created_at", { ascending: false });

  if (error || !orderRows) return [];

  const orders: Order[] = [];
  for (const row of orderRows) {
    const { data: itemRows } = await db
      .from("order_items")
      .select("*")
      .eq("order_id", row.id);
    const items = (itemRows ?? []).map(mapOrderItem);
    orders.push(mapOrder(row, items));
  }

  return orders;
}

export async function getAllOrders(
  limit = 50,
  offset = 0,
  status?: OrderStatus,
): Promise<{ orders: Order[]; count: number }> {
  const db = getAdminSupabase();

  let query = db
    .from("orders")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (status) {
    query = query.eq("order_status", status);
  }

  const { data: orderRows, count, error } = await query;
  if (error || !orderRows) return { orders: [], count: 0 };

  const orders: Order[] = [];
  for (const row of orderRows) {
    const { data: itemRows } = await db
      .from("order_items")
      .select("*")
      .eq("order_id", row.id);
    const items = (itemRows ?? []).map(mapOrderItem);
    orders.push(mapOrder(row, items));
  }

  return { orders, count: count ?? 0 };
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
): Promise<Order | null> {
  const db = getAdminSupabase();

  const { error } = await db
    .from("orders")
    .update({ order_status: status })
    .eq("id", orderId);

  if (error) throw new Error(error.message);
  return getOrderById(orderId);
}

export async function updatePaymentStatus(
  orderId: string,
  status: PaymentStatus,
  mpesaReceipt?: string,
): Promise<void> {
  const db = getAdminSupabase();

  const update: Record<string, unknown> = { payment_status: status };
  if (mpesaReceipt) update.mpesa_receipt_number = mpesaReceipt;

  // If payment is successful, auto-confirm the order
  if (status === "paid") {
    update.order_status = "confirmed";
  }

  const { error } = await db.from("orders").update(update).eq("id", orderId);

  if (error) throw new Error(error.message);
}
