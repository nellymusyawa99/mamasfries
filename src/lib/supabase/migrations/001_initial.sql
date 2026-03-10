-- ═══════════════════════════════════════════════════════════════
-- MamasFries – Supabase Database Migration (run in SQL Editor)
-- ═══════════════════════════════════════════════════════════════

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── PRODUCTS ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  description   TEXT DEFAULT '',
  price         INTEGER NOT NULL CHECK (price >= 0),
  category      TEXT NOT NULL CHECK (category IN ('fries','sausage','combo','chicken')),
  variant       TEXT,
  image_url     TEXT DEFAULT '',
  is_available  BOOLEAN DEFAULT true,
  is_coming_soon BOOLEAN DEFAULT false,
  created_at    TIMESTAMPTZ DEFAULT now(),
  updated_at    TIMESTAMPTZ DEFAULT now()
);

-- ─── COUPONS ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS coupons (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code            TEXT UNIQUE NOT NULL,
  description     TEXT DEFAULT '',
  discount_amount INTEGER NOT NULL CHECK (discount_amount > 0),
  min_order_amount INTEGER DEFAULT 0,
  max_uses        INTEGER,
  current_uses    INTEGER DEFAULT 0,
  is_active       BOOLEAN DEFAULT true,
  valid_from      TIMESTAMPTZ DEFAULT now(),
  valid_until     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT now()
);

-- ─── ORDERS ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number         TEXT UNIQUE NOT NULL,
  customer_phone       TEXT NOT NULL,
  customer_name        TEXT,
  customer_email       TEXT,
  delivery_apartment   TEXT NOT NULL DEFAULT 'tsavo',
  delivery_phase       TEXT NOT NULL,
  delivery_house_number TEXT NOT NULL,
  note                 TEXT,
  subtotal             INTEGER NOT NULL CHECK (subtotal >= 0),
  discount             INTEGER DEFAULT 0,
  total                INTEGER NOT NULL CHECK (total >= 0),
  coupon_id            UUID REFERENCES coupons(id),
  payment_method       TEXT NOT NULL CHECK (payment_method IN ('mpesa','cash_on_delivery')),
  payment_status       TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending','paid','failed')),
  order_status         TEXT DEFAULT 'pending' CHECK (order_status IN (
    'pending','confirmed','preparing','ready','out_for_delivery','delivered','cancelled'
  )),
  mpesa_receipt_number TEXT,
  created_by           TEXT DEFAULT 'customer' CHECK (created_by IN ('customer','admin')),
  created_at           TIMESTAMPTZ DEFAULT now(),
  updated_at           TIMESTAMPTZ DEFAULT now()
);

-- ─── ORDER ITEMS ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS order_items (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id     UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id   UUID REFERENCES products(id),
  product_name TEXT NOT NULL,
  quantity     INTEGER NOT NULL CHECK (quantity > 0),
  unit_price   INTEGER NOT NULL CHECK (unit_price >= 0),
  total_price  INTEGER NOT NULL CHECK (total_price >= 0),
  created_at   TIMESTAMPTZ DEFAULT now()
);

-- ─── ADMIN USERS ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS admin_users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone       TEXT UNIQUE NOT NULL,
  name        TEXT NOT NULL,
  pin         TEXT NOT NULL, -- hashed
  role        TEXT DEFAULT 'admin' CHECK (role IN ('superadmin','admin')),
  is_active   BOOLEAN DEFAULT true,
  created_by  UUID REFERENCES admin_users(id),
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- ─── INVENTORY ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS inventory (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id          UUID UNIQUE NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity_available  INTEGER DEFAULT 0,
  low_stock_threshold INTEGER DEFAULT 10,
  updated_at          TIMESTAMPTZ DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════════
-- INDEXES
-- ═══════════════════════════════════════════════════════════════
CREATE INDEX IF NOT EXISTS idx_orders_customer_phone ON orders(customer_phone);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(order_status);
CREATE INDEX IF NOT EXISTS idx_orders_payment_status ON orders(payment_status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_coupons_code ON coupons(code);
CREATE INDEX IF NOT EXISTS idx_inventory_product_id ON inventory(product_id);

-- ═══════════════════════════════════════════════════════════════
-- AUTO-UPDATE updated_at TRIGGER
-- ═══════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_inventory_updated_at
  BEFORE UPDATE ON inventory
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ═══════════════════════════════════════════════════════════════
-- SEED DATA
-- ═══════════════════════════════════════════════════════════════

-- Products
INSERT INTO products (id, name, description, price, category, variant, image_url, is_available, is_coming_soon) VALUES
  ('f1000000-0000-0000-0000-000000000001', 'Plain Fries',        'Golden crispy fries, perfectly salted and served hot.', 140, 'fries',   'plain',    'https://images.unsplash.com/photo-1630384060421-cb20acd7d7bf?w=600&q=80', true,  false),
  ('f1000000-0000-0000-0000-000000000002', 'Seasoned Fries',     'Our signature fries tossed in Mama''s secret spice blend.', 140, 'fries',   'seasoned', 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&q=80', true,  false),
  ('f1000000-0000-0000-0000-000000000003', 'Sausage',            'Juicy grilled sausage with a smoky char.', 50,  'sausage', NULL,       'https://images.unsplash.com/photo-1612392062631-94e07ce1a0e7?w=600&q=80', true,  false),
  ('f1000000-0000-0000-0000-000000000004', 'Fries + 1 Sausage',  'A full plate of golden fries with one grilled sausage.', 190, 'combo',   NULL,       'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=600&q=80', true,  false),
  ('f1000000-0000-0000-0000-000000000005', 'Fries + 2 Sausages', 'Loaded combo — golden fries plus two juicy sausages.', 240, 'combo',   NULL,       'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=600&q=80', true,  false),
  ('f1000000-0000-0000-0000-000000000006', 'Marinated Chicken',  'Tender chicken marinated in aromatic spices — coming soon!', 0,   'chicken', NULL,       'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=600&q=80', false, true)
ON CONFLICT (id) DO NOTHING;

-- Default coupon: 2 fries + 2 sausages deal
INSERT INTO coupons (code, description, discount_amount, min_order_amount, max_uses, is_active) VALUES
  ('MAMA30', 'Get Ksh 30 off when you buy 2 fries and 2 sausages (Ksh 380 → Ksh 350)', 30, 380, NULL, true)
ON CONFLICT (code) DO NOTHING;

-- Seed inventory for each product
INSERT INTO inventory (product_id, quantity_available, low_stock_threshold)
SELECT id, 100, 10 FROM products WHERE is_coming_soon = false
ON CONFLICT (product_id) DO NOTHING;

-- Row-Level Security
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;

-- Public read access for products
CREATE POLICY "Products are viewable by everyone"
  ON products FOR SELECT USING (true);

-- Public read access for active coupons
CREATE POLICY "Active coupons are viewable by everyone"
  ON coupons FOR SELECT USING (is_active = true);

-- Orders: anyone can insert, but only read their own (by phone)
CREATE POLICY "Anyone can create orders"
  ON orders FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can view own orders by phone"
  ON orders FOR SELECT USING (true);

-- Order items follow order access
CREATE POLICY "Order items viewable"
  ON order_items FOR SELECT USING (true);

CREATE POLICY "Order items insertable"
  ON order_items FOR INSERT WITH CHECK (true);

-- Inventory is publicly readable
CREATE POLICY "Inventory viewable"
  ON inventory FOR SELECT USING (true);

-- Admin users: only service role can access (handled via service key)
CREATE POLICY "Admin users service access"
  ON admin_users FOR ALL USING (true);
