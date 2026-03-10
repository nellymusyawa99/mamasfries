/* ──────────────────────────────────────────────────────────────
   Site-wide constants – single source of truth for branding,
   contact info, and configuration values.
   ────────────────────────────────────────────────────────────── */

export const SITE_NAME = "Mama's Fries";
export const SITE_TAGLINE = "Golden Crispy. Always Fresh.";
export const SITE_DESCRIPTION =
  "The crispiest fries and juiciest sausages delivered to your door. Order now from Mama's Fries – Tsavo Apartments.";

/** WhatsApp number in international format (no + prefix) */
export const WHATSAPP_NUMBER = "254700000000"; // TODO: Replace with actual number

/** Estimated preparation time shown after order placement */
export const ESTIMATED_PREP_MINUTES = 15;

/** Currency */
export const CURRENCY = "KES";
export const CURRENCY_SYMBOL = "Ksh";

/** Order number prefix */
export const ORDER_PREFIX = "MF";

/** M-Pesa config keys (values come from env) */
export const MPESA_ENV = {
  CONSUMER_KEY: process.env.MPESA_CONSUMER_KEY ?? "",
  CONSUMER_SECRET: process.env.MPESA_CONSUMER_SECRET ?? "",
  SHORTCODE: process.env.MPESA_SHORTCODE ?? "174379",
  PASSKEY: process.env.MPESA_PASSKEY ?? "",
  CALLBACK_URL: process.env.MPESA_CALLBACK_URL ?? "",
  /** "sandbox" | "production" */
  ENVIRONMENT: (process.env.MPESA_ENVIRONMENT ?? "sandbox") as
    | "sandbox"
    | "production",
} as const;

export const MPESA_BASE_URL = {
  sandbox: "https://sandbox.safaricom.co.ke",
  production: "https://api.safaricom.co.ke",
} as const;

/** Resend API Key */
export const RESEND_API_KEY = process.env.RESEND_API_KEY ?? "";
export const EMAIL_FROM = "orders@mamasfries.co.ke"; // TODO: configure in Resend

/** Supabase */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const SUPABASE_SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

/** Pagination defaults */
export const DEFAULT_PAGE_SIZE = 20;

/** Social / external links */
export const SOCIAL_LINKS = {
  whatsapp: `https://wa.me/${WHATSAPP_NUMBER}`,
} as const;
