/* ──────────────────────────────────────────────────────────────
   POST /api/auth/login – Simple login.
   For customers: verifies phone format and returns orders.
   For admin: verifies email + password against admin_users table.
   ────────────────────────────────────────────────────────────── */

import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { customerLoginSchema, adminLoginSchema } from "@/lib/validators/auth";
import { normalizePhone } from "@/lib/validators/order";
import type { ApiResponse } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const isAdmin = body.email !== undefined && body.password !== undefined;

    if (isAdmin) {
      // Admin login via email + password
      const parsed = adminLoginSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json<ApiResponse>(
          { success: false, error: parsed.error.issues[0]?.message },
          { status: 400 },
        );
      }

      const db = getAdminSupabase();

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: admin } = await db
        .from("admin_users")
        .select("*")
        .eq("email", parsed.data.email.toLowerCase())
        .eq("is_active", true)
        .single() as { data: any };

      if (!admin || admin.password !== parsed.data.password) {
        return NextResponse.json<ApiResponse>(
          { success: false, error: "Invalid email or password" },
          { status: 401 },
        );
      }

      // Set admin session cookie
      const response = NextResponse.json<ApiResponse>({
        success: true,
        data: {
          id: admin.id,
          email: admin.email,
          name: admin.name,
          role: admin.role,
        },
      });

      response.cookies.set("admin_session", admin.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7, // 7 days
        path: "/",
      });

      return response;
    } else {
      // Customer login – just validate phone
      const parsed = customerLoginSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json<ApiResponse>(
          { success: false, error: parsed.error.issues[0]?.message },
          { status: 400 },
        );
      }

      const phone = normalizePhone(parsed.data.phone);

      // Set customer phone cookie
      const response = NextResponse.json<ApiResponse>({
        success: true,
        data: { phone },
      });

      response.cookies.set("customer_phone", phone, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 30, // 30 days
        path: "/",
      });

      return response;
    }
  } catch (err) {
    console.error("[API] Login error:", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Login failed" },
      { status: 500 },
    );
  }
}
