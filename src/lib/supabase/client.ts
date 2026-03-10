"use client";
/* ──────────────────────────────────────────────────────────────
   Supabase Browser Client – used in Client Components.
   ────────────────────────────────────────────────────────────── */

import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "@/lib/constants/site";
import type { Database } from "./database.types";

export function createClient() {
  return createBrowserClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY);
}
