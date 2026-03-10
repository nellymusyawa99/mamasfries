/* ──────────────────────────────────────────────────────────────
   Admin Users API – create & manage admin/superadmin users.
   ────────────────────────────────────────────────────────────── */

import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { createAdminSchema } from "@/lib/validators/auth";
import type { ApiResponse } from "@/lib/types";

function verifyAdmin(req: NextRequest): string | null {
  return req.cookies.get("admin_session")?.value ?? null;
}

export async function GET(req: NextRequest) {
  if (!verifyAdmin(req)) {
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  const db = getAdminSupabase();
  const { data } = await db
    .from("admin_users")
    .select("id, email, phone, name, role, is_active, created_at")
    .order("created_at", { ascending: false });

  return NextResponse.json<ApiResponse>({ success: true, data: data ?? [] });
}

export async function POST(req: NextRequest) {
  const adminId = verifyAdmin(req);
  if (!adminId) {
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const body = await req.json();
    const parsed = createAdminSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: parsed.error.issues[0]?.message },
        { status: 400 },
      );
    }

    const db = getAdminSupabase();

    const { data, error } = await db
      .from("admin_users")
      .insert({
        email: parsed.data.email.toLowerCase(),
        name: parsed.data.name,
        password: parsed.data.password, // In production, hash this
        phone: parsed.data.phone ?? null,
        role: parsed.data.role,
        created_by: adminId,
      })
      .select("id, email, phone, name, role, is_active, created_at")
      .single();

    if (error) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: error.message },
        { status: 400 },
      );
    }

    return NextResponse.json<ApiResponse>(
      { success: true, data },
      { status: 201 },
    );
  } catch (err) {
    console.error("[Admin] Create user error:", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Failed to create admin user" },
      { status: 500 },
    );
  }
}

export async function PUT(req: NextRequest) {
  if (!verifyAdmin(req)) {
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const { userId, isActive } = await req.json();
    const db = getAdminSupabase();

    const { error } = await db
      .from("admin_users")
      .update({ is_active: isActive })
      .eq("id", userId);

    if (error) throw new Error(error.message);

    return NextResponse.json<ApiResponse>({ success: true, message: "Updated" });
  } catch (err) {
    console.error("[Admin] Update user error:", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Failed to update user" },
      { status: 500 },
    );
  }
}
