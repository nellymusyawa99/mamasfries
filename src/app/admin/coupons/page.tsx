"use client";

/* ──────────────────────────────────────────────────────────────
   Admin Coupons Page – create, manage, enable/disable coupons.
   ────────────────────────────────────────────────────────────── */

import { useEffect, useState } from "react";
import { Plus, Tag, Trash2, ToggleLeft, ToggleRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, formatDate } from "@/lib/format";
import { toast } from "sonner";
import type { Coupon } from "@/lib/types";

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  // New coupon form
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountAmount, setDiscountAmount] = useState("");
  const [minOrderAmount, setMinOrderAmount] = useState("");
  const [maxUses, setMaxUses] = useState("");
  const [creating, setCreating] = useState(false);

  const fetchCoupons = async () => {
    try {
      const res = await fetch("/api/admin/coupons");
      const data = await res.json();
      if (data.success) setCoupons(data.data ?? []);
    } catch {
      toast.error("Failed to load coupons");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.toUpperCase(),
          description,
          discountAmount: parseInt(discountAmount, 10),
          minOrderAmount: parseInt(minOrderAmount || "0", 10),
          maxUses: maxUses ? parseInt(maxUses, 10) : null,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Coupon created!");
        setDialogOpen(false);
        resetForm();
        fetchCoupons();
      } else {
        toast.error(data.error ?? "Failed to create coupon");
      }
    } catch {
      toast.error("Failed to create coupon");
    } finally {
      setCreating(false);
    }
  };

  const toggleCoupon = async (couponId: string, isActive: boolean) => {
    try {
      await fetch("/api/admin/coupons", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ couponId, isActive: !isActive }),
      });
      toast.success(isActive ? "Coupon deactivated" : "Coupon activated");
      fetchCoupons();
    } catch {
      toast.error("Failed to update coupon");
    }
  };

  const deleteCoupon = async (couponId: string) => {
    if (!confirm("Delete this coupon?")) return;
    try {
      await fetch("/api/admin/coupons", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ couponId }),
      });
      toast.success("Coupon deleted");
      fetchCoupons();
    } catch {
      toast.error("Failed to delete coupon");
    }
  };

  const resetForm = () => {
    setCode("");
    setDescription("");
    setDiscountAmount("");
    setMinOrderAmount("");
    setMaxUses("");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl font-bold">Coupons</h1>
          <p className="text-sm text-muted-foreground">
            Create and manage discount coupons
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger className="inline-flex items-center justify-center rounded-md bg-brand-yellow px-4 py-2 text-sm text-brand-dark font-bold hover:bg-brand-yellow/90 transition-colors">
            <Plus className="mr-2 h-4 w-4" /> New Coupon
          </DialogTrigger>
          <DialogContent className="border-border bg-brand-surface">
            <DialogHeader>
              <DialogTitle>Create Coupon</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <Label className="text-xs text-muted-foreground">Code *</Label>
                <Input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="MAMA30"
                  className="mt-1 bg-brand-surface-2 uppercase"
                  required
                />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Description</Label>
                <Input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Get Ksh 30 off..."
                  className="mt-1 bg-brand-surface-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-muted-foreground">
                    Discount (KES) *
                  </Label>
                  <Input
                    type="number"
                    value={discountAmount}
                    onChange={(e) => setDiscountAmount(e.target.value)}
                    placeholder="30"
                    className="mt-1 bg-brand-surface-2"
                    required
                    min={1}
                  />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">
                    Min Order (KES)
                  </Label>
                  <Input
                    type="number"
                    value={minOrderAmount}
                    onChange={(e) => setMinOrderAmount(e.target.value)}
                    placeholder="0"
                    className="mt-1 bg-brand-surface-2"
                  />
                </div>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">
                  Max Uses (blank = unlimited)
                </Label>
                <Input
                  type="number"
                  value={maxUses}
                  onChange={(e) => setMaxUses(e.target.value)}
                  placeholder="Unlimited"
                  className="mt-1 bg-brand-surface-2"
                />
              </div>
              <Button
                type="submit"
                disabled={creating}
                className="w-full bg-brand-yellow text-brand-dark font-bold"
              >
                {creating ? "Creating..." : "Create Coupon"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Coupons list */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      ) : coupons.length === 0 ? (
        <div className="py-12 text-center text-muted-foreground">
          <Tag className="mx-auto mb-3 h-8 w-8 opacity-30" />
          <p>No coupons yet</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {coupons.map((coupon) => (
            <Card key={coupon.id} className="border-border bg-brand-surface">
              <CardHeader className="flex flex-row items-start justify-between pb-2">
                <div>
                  <CardTitle className="flex items-center gap-2 text-brand-yellow">
                    <Tag className="h-4 w-4" />
                    {coupon.code}
                  </CardTitle>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {coupon.description}
                  </p>
                </div>
                <Badge variant={coupon.isActive ? "default" : "secondary"}>
                  {coupon.isActive ? "Active" : "Inactive"}
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                  <div>
                    <span className="font-medium text-foreground">Discount:</span>{" "}
                    {formatPrice(coupon.discountAmount)}
                  </div>
                  <div>
                    <span className="font-medium text-foreground">Min Order:</span>{" "}
                    {formatPrice(coupon.minOrderAmount)}
                  </div>
                  <div>
                    <span className="font-medium text-foreground">Uses:</span>{" "}
                    {coupon.currentUses}
                    {coupon.maxUses ? ` / ${coupon.maxUses}` : " / ∞"}
                  </div>
                  <div>
                    <span className="font-medium text-foreground">Created:</span>{" "}
                    {formatDate(coupon.createdAt)}
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleCoupon(coupon.id, coupon.isActive)}
                    className="text-xs text-muted-foreground"
                  >
                    {coupon.isActive ? (
                      <ToggleRight className="mr-1 h-4 w-4 text-brand-green" />
                    ) : (
                      <ToggleLeft className="mr-1 h-4 w-4" />
                    )}
                    {coupon.isActive ? "Deactivate" : "Activate"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteCoupon(coupon.id)}
                    className="text-xs text-destructive"
                  >
                    <Trash2 className="mr-1 h-4 w-4" /> Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
