"use client";

/* ──────────────────────────────────────────────────────────────
   Admin Orders Page – view, filter, and manage all orders.
   ────────────────────────────────────────────────────────────── */

import { useEffect, useState, useCallback } from "react";
import {
  Search,
  Filter,
  RefreshCw,
  Eye,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatPrice,
  formatDate,
  formatPhone,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_COLORS,
  PAYMENT_METHOD_LABELS,
} from "@/lib/format";
import { toast } from "sonner";
import type { Order, OrderStatus } from "@/lib/types";

const ALL_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "preparing",
  "ready",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      const res = await fetch(`/api/admin/orders?${params}`);
      const data = await res.json();
      if (data.success) {
        setOrders(data.data.orders ?? []);
      }
    } catch {
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const updateOrderStatus = async (orderId: string, newStatus: OrderStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, orderStatus: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Order updated to ${ORDER_STATUS_LABELS[newStatus]}`);
        fetchOrders();
        if (selectedOrder?.id === orderId) {
          setSelectedOrder({ ...selectedOrder, orderStatus: newStatus });
        }
      }
    } catch {
      toast.error("Failed to update order");
    } finally {
      setUpdatingId(null);
    }
  };

  const updatePaymentStatus = async (orderId: string, status: string) => {
    try {
      await fetch("/api/admin/orders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, paymentStatus: status }),
      });
      toast.success("Payment status updated");
      fetchOrders();
    } catch {
      toast.error("Failed to update payment");
    }
  };

  const filteredOrders = orders.filter((order) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      order.orderNumber.toLowerCase().includes(q) ||
      order.customerPhone.includes(q) ||
      (order.customerName?.toLowerCase().includes(q) ?? false)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl font-bold">Orders</h1>
          <p className="text-sm text-muted-foreground">
            Manage and track all customer orders
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchOrders}
          className="border-border text-muted-foreground"
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by order #, phone, name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-brand-surface pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val ?? "all")}>
          <SelectTrigger className="w-full bg-brand-surface sm:w-48">
            <Filter className="mr-2 h-4 w-4" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-brand-surface border-border">
            <SelectItem value="all">All Statuses</SelectItem>
            {ALL_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {ORDER_STATUS_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Orders list */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="py-12 text-center text-muted-foreground">
          No orders found
        </div>
      ) : (
        <div className="space-y-2">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="flex flex-col gap-3 rounded-xl border border-border bg-brand-surface p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-[var(--font-display)] text-sm font-bold text-brand-yellow">
                    {order.orderNumber}
                  </span>
                  <Badge
                    variant="secondary"
                    className={`text-[10px] ${ORDER_STATUS_COLORS[order.orderStatus]}`}
                  >
                    {ORDER_STATUS_LABELS[order.orderStatus]}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {formatPhone(order.customerPhone)}
                  {order.customerName ? ` · ${order.customerName}` : ""} ·{" "}
                  {formatDate(order.createdAt)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {order.items.map((i) => `${i.productName} ×${i.quantity}`).join(", ")}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-bold text-brand-yellow">
                    {formatPrice(order.total)}
                  </p>
                  <p className="text-[10px] text-muted-foreground capitalize">
                    {PAYMENT_METHOD_LABELS[order.paymentMethod]} ·{" "}
                    {order.paymentStatus}
                  </p>
                </div>

                {/* Status quick-update */}
                <Select
                  value={order.orderStatus}
                  onValueChange={(val) => {
                    if (val) updateOrderStatus(order.id, val as OrderStatus);
                  }}
                  disabled={updatingId === order.id}
                >
                  <SelectTrigger className="w-36 bg-brand-surface-2 text-xs">
                    <ChevronDown className="h-3 w-3" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-brand-surface border-border">
                    {ALL_STATUSES.map((s) => (
                      <SelectItem key={s} value={s} className="text-xs">
                        {ORDER_STATUS_LABELS[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSelectedOrder(order)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <Eye className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Order Detail Dialog */}
      <Dialog
        open={!!selectedOrder}
        onOpenChange={(open) => !open && setSelectedOrder(null)}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto border-border bg-brand-surface sm:max-w-lg">
          {selectedOrder && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <span className="text-brand-yellow">
                    {selectedOrder.orderNumber}
                  </span>
                  <Badge className={ORDER_STATUS_COLORS[selectedOrder.orderStatus]}>
                    {ORDER_STATUS_LABELS[selectedOrder.orderStatus]}
                  </Badge>
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-4 text-sm">
                {/* Customer info */}
                <div className="space-y-1">
                  <p className="font-medium">Customer</p>
                  <p className="text-muted-foreground">
                    {formatPhone(selectedOrder.customerPhone)}
                    {selectedOrder.customerName ? ` · ${selectedOrder.customerName}` : ""}
                  </p>
                  {selectedOrder.customerEmail && (
                    <p className="text-muted-foreground">{selectedOrder.customerEmail}</p>
                  )}
                </div>

                <Separator className="bg-border" />

                {/* Items */}
                <div>
                  <p className="mb-2 font-medium">Items</p>
                  {selectedOrder.items.map((item) => (
                    <div key={item.id} className="flex justify-between py-1">
                      <span>
                        {item.productName} × {item.quantity}
                      </span>
                      <span className="font-medium">{formatPrice(item.totalPrice)}</span>
                    </div>
                  ))}
                </div>

                <Separator className="bg-border" />

                {/* Totals */}
                <div className="space-y-1">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span>{formatPrice(selectedOrder.subtotal)}</span>
                  </div>
                  {selectedOrder.discount > 0 && (
                    <div className="flex justify-between text-brand-green">
                      <span>Discount</span>
                      <span>-{formatPrice(selectedOrder.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-bold text-brand-yellow">
                    <span>Total</span>
                    <span>{formatPrice(selectedOrder.total)}</span>
                  </div>
                </div>

                <Separator className="bg-border" />

                {/* Delivery */}
                <div className="space-y-1">
                  <p className="font-medium">Delivery</p>
                  <p className="text-muted-foreground">
                    {selectedOrder.deliveryApartment.charAt(0).toUpperCase() +
                      selectedOrder.deliveryApartment.slice(1)}{" "}
                    · {selectedOrder.deliveryPhase} · House{" "}
                    {selectedOrder.deliveryHouseNumber}
                  </p>
                </div>

                {/* Payment */}
                <div className="flex items-center gap-2">
                  <p className="font-medium">Payment:</p>
                  <span className="text-muted-foreground">
                    {PAYMENT_METHOD_LABELS[selectedOrder.paymentMethod]}
                  </span>
                  <Select
                    value={selectedOrder.paymentStatus}
                    onValueChange={(val) => {
                      if (val) updatePaymentStatus(selectedOrder.id, val);
                    }}
                  >
                    <SelectTrigger className="ml-auto w-28 bg-brand-surface-2 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-brand-surface border-border">
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="paid">Paid</SelectItem>
                      <SelectItem value="failed">Failed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {selectedOrder.note && (
                  <div>
                    <p className="font-medium">Note</p>
                    <p className="text-muted-foreground">{selectedOrder.note}</p>
                  </div>
                )}

                {/* Quick status buttons */}
                <div className="grid grid-cols-3 gap-2 pt-2">
                  {(["confirmed", "preparing", "ready", "out_for_delivery", "delivered", "cancelled"] as OrderStatus[]).map(
                    (status) => (
                      <Button
                        key={status}
                        size="sm"
                        variant={selectedOrder.orderStatus === status ? "default" : "outline"}
                        onClick={() => updateOrderStatus(selectedOrder.id, status)}
                        className={
                          selectedOrder.orderStatus === status
                            ? "bg-brand-yellow text-brand-dark"
                            : "border-border text-muted-foreground text-[10px]"
                        }
                      >
                        {ORDER_STATUS_LABELS[status]}
                      </Button>
                    ),
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
