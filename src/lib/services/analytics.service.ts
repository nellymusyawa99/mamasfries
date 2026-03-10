/* ──────────────────────────────────────────────────────────────
   Analytics Service – business intelligence for admin dashboard.
   ────────────────────────────────────────────────────────────── */

import { getAdminSupabase } from "@/lib/supabase/admin";
import type { AnalyticsSummary, DailySales, ProductSales } from "@/lib/types";
import {
  startOfDay,
  startOfWeek,
  startOfMonth,
  format,
  subDays,
} from "date-fns";

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  const db = getAdminSupabase();
  const now = new Date();
  const todayStart = startOfDay(now).toISOString();
  const weekStart = startOfWeek(now, { weekStartsOn: 1 }).toISOString();
  const monthStart = startOfMonth(now).toISOString();

  // Today's revenue & order count
  const { data: todayData } = await db
    .from("orders")
    .select("total")
    .gte("created_at", todayStart)
    .in("payment_status", ["paid"])
    .neq("order_status", "cancelled");

  const todayRevenue = (todayData ?? []).reduce((s, r) => s + r.total, 0);
  const todayOrders = todayData?.length ?? 0;

  // Week's revenue & order count
  const { data: weekData } = await db
    .from("orders")
    .select("total")
    .gte("created_at", weekStart)
    .in("payment_status", ["paid"])
    .neq("order_status", "cancelled");

  const weekRevenue = (weekData ?? []).reduce((s, r) => s + r.total, 0);
  const weekOrders = weekData?.length ?? 0;

  // Month's revenue & order count
  const { data: monthData } = await db
    .from("orders")
    .select("total")
    .gte("created_at", monthStart)
    .in("payment_status", ["paid"])
    .neq("order_status", "cancelled");

  const monthRevenue = (monthData ?? []).reduce((s, r) => s + r.total, 0);
  const monthOrders = monthData?.length ?? 0;

  // Pending orders
  const { count: pendingOrders } = await db
    .from("orders")
    .select("*", { count: "exact", head: true })
    .in("order_status", ["pending", "confirmed", "preparing"]);

  // Top products (last 30 days)
  const thirtyDaysAgo = subDays(now, 30).toISOString();
  const { data: topProductsRaw } = await db
    .from("order_items")
    .select("product_name, quantity, total_price, order_id")
    .gte("created_at", thirtyDaysAgo);

  const productMap = new Map<string, ProductSales>();
  for (const item of topProductsRaw ?? []) {
    const existing = productMap.get(item.product_name) ?? {
      productName: item.product_name,
      quantitySold: 0,
      revenue: 0,
    };
    existing.quantitySold += item.quantity;
    existing.revenue += item.total_price;
    productMap.set(item.product_name, existing);
  }
  const topProducts = Array.from(productMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10);

  // Daily sales (last 14 days)
  const dailySales: DailySales[] = [];
  for (let i = 13; i >= 0; i--) {
    const day = subDays(now, i);
    const dayStr = format(day, "yyyy-MM-dd");
    const dayStart = startOfDay(day).toISOString();
    const dayEnd = startOfDay(subDays(now, i - 1)).toISOString();

    const { data: dayData } = await db
      .from("orders")
      .select("total")
      .gte("created_at", dayStart)
      .lt("created_at", i === 0 ? new Date(Date.now() + 86400000).toISOString() : dayEnd)
      .eq("payment_status", "paid")
      .neq("order_status", "cancelled");

    const revenue = (dayData ?? []).reduce((s, r) => s + r.total, 0);
    const orders = dayData?.length ?? 0;

    dailySales.push({
      date: dayStr,
      totalOrders: orders,
      totalRevenue: revenue,
      averageOrderValue: orders > 0 ? Math.round(revenue / orders) : 0,
    });
  }

  return {
    todayRevenue,
    todayOrders,
    weekRevenue,
    weekOrders,
    monthRevenue,
    monthOrders,
    pendingOrders: pendingOrders ?? 0,
    topProducts,
    dailySales,
  };
}

/** Revenue projection based on average daily revenue */
export function projectRevenue(dailySales: DailySales[]): {
  projectedWeekly: number;
  projectedMonthly: number;
} {
  const nonZeroDays = dailySales.filter((d) => d.totalRevenue > 0);
  if (nonZeroDays.length === 0) {
    return { projectedWeekly: 0, projectedMonthly: 0 };
  }

  const avgDaily =
    nonZeroDays.reduce((s, d) => s + d.totalRevenue, 0) / nonZeroDays.length;

  return {
    projectedWeekly: Math.round(avgDaily * 7),
    projectedMonthly: Math.round(avgDaily * 30),
  };
}
