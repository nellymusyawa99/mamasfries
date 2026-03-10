/* ──────────────────────────────────────────────────────────────
   GET /api/admin/analytics – Dashboard analytics data.
   ────────────────────────────────────────────────────────────── */

import { NextRequest, NextResponse } from "next/server";
import {
  getAnalyticsSummary,
  projectRevenue,
} from "@/lib/services/analytics.service";
import type { ApiResponse } from "@/lib/types";

export async function GET(req: NextRequest) {
  const adminId = req.cookies.get("admin_session")?.value;
  if (!adminId) {
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const summary = await getAnalyticsSummary();
    const projection = projectRevenue(summary.dailySales);

    return NextResponse.json<ApiResponse>({
      success: true,
      data: { ...summary, ...projection },
    });
  } catch (err) {
    console.error("[Admin] Analytics error:", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Failed to load analytics" },
      { status: 500 },
    );
  }
}
