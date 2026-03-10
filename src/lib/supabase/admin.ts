/* ──────────────────────────────────────────────────────────────
   Supabase Admin Client – service-role key, used ONLY in
   server-side code for privileged operations (admin dashboard,
   payment callbacks, etc.).
   ────────────────────────────────────────────────────────────── */

import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_SERVICE_KEY } from "@/lib/constants/site";
import type { Database } from "./database.types";

let adminClient: ReturnType<typeof createClient<Database>> | null = null;

export function getAdminSupabase() {
  if (!adminClient) {
    adminClient = createClient<Database>(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  return adminClient;
}
