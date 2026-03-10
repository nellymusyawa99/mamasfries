"use client";

/* ──────────────────────────────────────────────────────────────
   Admin Dashboard – analytics overview, charts, KPIs.
   ────────────────────────────────────────────────────────────── */

import { useEffect, useState } from "react";
import {
  TrendingUp,
  ShoppingBag,
  DollarSign,
  Clock,
  BarChart3,
  Target,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, formatShortDate } from "@/lib/format";

interface AnalyticsData {
  todayRevenue: number;
  todayOrders: number;
  weekRevenue: number;
  weekOrders: number;
  monthRevenue: number;
  monthOrders: number;
  pendingOrders: number;
  projectedWeekly: number;
  projectedMonthly: number;
  topProducts: { productName: string; quantitySold: number; revenue: number }[];
  dailySales: { date: string; totalOrders: number; totalRevenue: number; averageOrderValue: number }[];
}

export default function AdminDashboard() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/admin/analytics");
        const json = await res.json();
        if (json.success) setData(json.data);
      } catch (err) {
        console.error("Failed to load analytics:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  if (!data) {
    return (
      <p className="py-12 text-center text-muted-foreground">
        Failed to load analytics. Check your Supabase connection.
      </p>
    );
  }

  const kpis = [
    {
      label: "Today Revenue",
      value: formatPrice(data.todayRevenue),
      sub: `${data.todayOrders} orders`,
      icon: DollarSign,
      color: "text-brand-yellow",
    },
    {
      label: "This Week",
      value: formatPrice(data.weekRevenue),
      sub: `${data.weekOrders} orders`,
      icon: TrendingUp,
      color: "text-brand-green",
    },
    {
      label: "This Month",
      value: formatPrice(data.monthRevenue),
      sub: `${data.monthOrders} orders`,
      icon: BarChart3,
      color: "text-blue-400",
    },
    {
      label: "Pending",
      value: data.pendingOrders.toString(),
      sub: "active orders",
      icon: Clock,
      color: "text-orange-400",
    },
  ];

  // Simple ASCII bar chart for daily sales
  const maxRevenue = Math.max(...data.dailySales.map((d) => d.totalRevenue), 1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[var(--font-display)] text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Business overview and analytics
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="border-border bg-brand-surface">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                {kpi.label}
              </CardTitle>
              <kpi.icon className={`h-4 w-4 ${kpi.color}`} />
            </CardHeader>
            <CardContent>
              <p className={`text-2xl font-bold ${kpi.color}`}>{kpi.value}</p>
              <p className="mt-1 text-xs text-muted-foreground">{kpi.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Projections */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border-border bg-brand-surface">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Weekly Projection
            </CardTitle>
            <Target className="h-4 w-4 text-brand-yellow" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-brand-yellow">
              {formatPrice(data.projectedWeekly)}
            </p>
            <p className="text-xs text-muted-foreground">Based on average daily sales</p>
          </CardContent>
        </Card>
        <Card className="border-border bg-brand-surface">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Monthly Projection
            </CardTitle>
            <Target className="h-4 w-4 text-brand-green" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-brand-green">
              {formatPrice(data.projectedMonthly)}
            </p>
            <p className="text-xs text-muted-foreground">Based on average daily sales</p>
          </CardContent>
        </Card>
      </div>

      {/* Daily Sales Chart (simple bar chart) */}
      <Card className="border-border bg-brand-surface">
        <CardHeader>
          <CardTitle className="text-sm">Daily Sales (Last 14 Days)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-1.5 h-48">
            {data.dailySales.map((day) => {
              const height = maxRevenue > 0
                ? Math.max(4, (day.totalRevenue / maxRevenue) * 100)
                : 4;
              return (
                <div
                  key={day.date}
                  className="group relative flex flex-1 flex-col items-center"
                >
                  <div
                    className="w-full rounded-t bg-brand-yellow/80 transition-colors hover:bg-brand-yellow"
                    style={{ height: `${height}%` }}
                  />
                  <span className="mt-2 text-[8px] text-muted-foreground sm:text-[10px]">
                    {formatShortDate(day.date)}
                  </span>
                  {/* Tooltip */}
                  <div className="absolute bottom-full mb-2 hidden rounded bg-brand-dark px-2 py-1 text-[10px] shadow-lg group-hover:block">
                    <p className="text-brand-yellow font-bold">{formatPrice(day.totalRevenue)}</p>
                    <p className="text-muted-foreground">{day.totalOrders} orders</p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Top Products */}
      <Card className="border-border bg-brand-surface">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <ShoppingBag className="h-4 w-4 text-brand-yellow" />
            Top Products (30 days)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {data.topProducts.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No sales data yet
            </p>
          ) : (
            <div className="space-y-3">
              {data.topProducts.map((product, i) => (
                <div key={product.productName} className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-yellow/10 text-xs font-bold text-brand-yellow">
                    {i + 1}
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{product.productName}</p>
                    <p className="text-xs text-muted-foreground">
                      {product.quantitySold} sold
                    </p>
                  </div>
                  <span className="text-sm font-bold text-brand-yellow">
                    {formatPrice(product.revenue)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
