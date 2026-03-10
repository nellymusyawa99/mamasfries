/* ──────────────────────────────────────────────────────────────
   MamasFries – Domain Types
   Single source of truth for all TypeScript interfaces/types.
   ────────────────────────────────────────────────────────────── */

// ─── Product ────────────────────────────────────────────────
export type ProductCategory = "fries" | "sausage" | "combo" | "chicken" | "drink";
export type FriesVariant = "plain" | "seasoned";

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number; // KES – whole numbers, no cents
  category: ProductCategory;
  variant?: FriesVariant;
  imageUrl: string;
  isAvailable: boolean;
  isComingSoon: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── Cart ───────────────────────────────────────────────────
export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  variant?: string;
  imageUrl: string;
}

// ─── Coupon ─────────────────────────────────────────────────
export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountAmount: number;
  minOrderAmount: number;
  maxUses: number | null;
  currentUses: number;
  isActive: boolean;
  validFrom: string;
  validUntil: string | null;
  createdAt: string;
}

// ─── Delivery ───────────────────────────────────────────────
export type ApartmentName = "tsavo";

export interface DeliveryDetails {
  apartment: ApartmentName;
  phase: string;
  houseNumber: string;
}

// ─── Order ──────────────────────────────────────────────────
export type PaymentMethod = "mpesa" | "cash_on_delivery";

export type PaymentStatus = "pending" | "paid" | "failed";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerPhone: string;
  customerName: string | null;
  customerEmail: string | null;
  deliveryApartment: string;
  deliveryPhase: string;
  deliveryHouseNumber: string;
  note: string | null;
  subtotal: number;
  discount: number;
  total: number;
  couponId: string | null;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  mpesaReceiptNumber: string | null;
  createdBy: "customer" | "admin";
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderPayload {
  customerPhone: string;
  customerName?: string;
  customerEmail?: string;
  deliveryApartment: ApartmentName;
  deliveryPhase: string;
  deliveryHouseNumber: string;
  note?: string;
  paymentMethod: PaymentMethod;
  couponCode?: string;
  items: {
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
  }[];
}

// ─── M-Pesa ─────────────────────────────────────────────────
export interface MpesaStkPushRequest {
  phone: string; // 254XXXXXXXXX format
  amount: number;
  orderId: string;
  orderNumber: string;
}

export interface MpesaStkPushResponse {
  MerchantRequestID: string;
  CheckoutRequestID: string;
  ResponseCode: string;
  ResponseDescription: string;
  CustomerMessage: string;
}

export interface MpesaCallbackResult {
  ResultCode: number;
  ResultDesc: string;
  MpesaReceiptNumber?: string;
  TransactionDate?: string;
  PhoneNumber?: string;
  Amount?: number;
}

// ─── Auth ───────────────────────────────────────────────────
export interface AdminUser {
  id: string;
  phone: string;
  name: string;
  pin: string; // hashed
  role: "superadmin" | "admin";
  isActive: boolean;
  createdBy: string | null;
  createdAt: string;
}

// ─── Analytics ──────────────────────────────────────────────
export interface DailySales {
  date: string;
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
}

export interface ProductSales {
  productName: string;
  quantitySold: number;
  revenue: number;
}

export interface AnalyticsSummary {
  todayRevenue: number;
  todayOrders: number;
  weekRevenue: number;
  weekOrders: number;
  monthRevenue: number;
  monthOrders: number;
  pendingOrders: number;
  topProducts: ProductSales[];
  dailySales: DailySales[];
}

// ─── Inventory ──────────────────────────────────────────────
export interface InventoryItem {
  id: string;
  productId: string;
  productName: string;
  quantityAvailable: number;
  lowStockThreshold: number;
  updatedAt: string;
}

// ─── API Response Envelope ──────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// ─── Database Row Mappers (snake_case → camelCase) ──────────
export interface DbProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  variant: string | null;
  image_url: string;
  is_available: boolean;
  is_coming_soon: boolean;
  created_at: string;
  updated_at: string;
}

export interface DbOrder {
  id: string;
  order_number: string;
  customer_phone: string;
  customer_name: string | null;
  customer_email: string | null;
  delivery_apartment: string;
  delivery_phase: string;
  delivery_house_number: string;
  note: string | null;
  subtotal: number;
  discount: number;
  total: number;
  coupon_id: string | null;
  payment_method: string;
  payment_status: string;
  order_status: string;
  mpesa_receipt_number: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface DbOrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  created_at: string;
}

export interface DbCoupon {
  id: string;
  code: string;
  description: string;
  discount_amount: number;
  min_order_amount: number;
  max_uses: number | null;
  current_uses: number;
  is_active: boolean;
  valid_from: string;
  valid_until: string | null;
  created_at: string;
}

export interface DbAdminUser {
  id: string;
  phone: string;
  name: string;
  pin: string;
  role: string;
  is_active: boolean;
  created_by: string | null;
  created_at: string;
}

export interface DbInventory {
  id: string;
  product_id: string;
  quantity_available: number;
  low_stock_threshold: number;
  updated_at: string;
}
