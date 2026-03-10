-- ═══════════════════════════════════════════════════════════════
-- Migration 003 – Add email + password login for admin users
-- ═══════════════════════════════════════════════════════════════

-- Add email and password columns to admin_users
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS email TEXT UNIQUE;
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS password TEXT;

-- Make phone and pin nullable (admin can log in via email instead)
ALTER TABLE admin_users ALTER COLUMN phone DROP NOT NULL;
ALTER TABLE admin_users ALTER COLUMN pin DROP NOT NULL;

-- Insert the first admin user
-- Email: nellymusyawa@gmail.com
-- Password: MamasFries@2026
INSERT INTO admin_users (name, email, password, phone, role, is_active)
VALUES (
  'Nelly Musyawa',
  'nellymusyawa@gmail.com',
  'MamasFries@2026',
  NULL,
  'superadmin',
  true
)
ON CONFLICT (email) DO NOTHING;
