/* ──────────────────────────────────────────────────────────────
   Supabase Server Client – used in Server Components, Route
   Handlers, and Server Actions. Uses cookies for session mgmt.
   ────────────────────────────────────────────────────────────── */

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "@/lib/constants/site";
import type { Database } from "./database.types";

export async function createServerSupabase() {
  const cookieStore = await cookies();

  return createServerClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // setAll can fail in Server Components – that's fine.
        }
      },
    },
  });
}
