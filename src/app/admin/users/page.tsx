"use client";

/* ──────────────────────────────────────────────────────────────
   Admin Users Page – manage admin/superadmin accounts.
   ────────────────────────────────────────────────────────────── */

import { useEffect, useState } from "react";
import { Plus, Users, Shield, ShieldCheck, UserX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/format";
import { toast } from "sonner";

interface AdminUserItem {
  id: string;
  email: string;
  phone: string | null;
  name: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("admin");
  const [creating, setCreating] = useState(false);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (data.success) setUsers(data.data ?? []);
    } catch {
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Admin user created!");
        setDialogOpen(false);
        setName("");
        setEmail("");
        setPassword("");
        setRole("admin");
        fetchUsers();
      } else {
        toast.error(data.error ?? "Failed to create user");
      }
    } catch {
      toast.error("Failed to create user");
    } finally {
      setCreating(false);
    }
  };

  const toggleUser = async (userId: string, isActive: boolean) => {
    try {
      await fetch("/api/admin/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, isActive: !isActive }),
      });
      toast.success(isActive ? "User deactivated" : "User activated");
      fetchUsers();
    } catch {
      toast.error("Failed to update user");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl font-bold">Admin Users</h1>
          <p className="text-sm text-muted-foreground">
            Manage admin accounts and permissions
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger className="inline-flex items-center justify-center rounded-md bg-brand-yellow px-4 py-2 text-sm text-brand-dark font-bold hover:bg-brand-yellow/90 transition-colors">
            <Plus className="mr-2 h-4 w-4" /> Add Admin
          </DialogTrigger>
          <DialogContent className="border-border bg-brand-surface">
            <DialogHeader>
              <DialogTitle>Create Admin User</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <Label className="text-xs text-muted-foreground">Name *</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="mt-1 bg-brand-surface-2"
                  required
                />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Email *</Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="mt-1 bg-brand-surface-2"
                  required
                />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Password (min 6 chars) *</Label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1 bg-brand-surface-2"
                  required
                />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Role</Label>
                <Select value={role} onValueChange={(val) => setRole(val ?? "admin")}>
                  <SelectTrigger className="mt-1 bg-brand-surface-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-brand-surface border-border">
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="superadmin">Super Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                type="submit"
                disabled={creating}
                className="w-full bg-brand-yellow text-brand-dark font-bold"
              >
                {creating ? "Creating..." : "Create Admin"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Users list */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : users.length === 0 ? (
        <div className="py-12 text-center text-muted-foreground">
          <Users className="mx-auto mb-3 h-8 w-8 opacity-30" />
          <p>No admin users</p>
          <p className="text-xs">Create your first admin above</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {users.map((user) => (
            <Card key={user.id} className="border-border bg-brand-surface">
              <CardHeader className="flex flex-row items-start justify-between pb-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-yellow/10">
                    {user.role === "superadmin" ? (
                      <ShieldCheck className="h-5 w-5 text-brand-yellow" />
                    ) : (
                      <Shield className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <CardTitle className="text-sm">{user.name}</CardTitle>
                    <p className="text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={user.role === "superadmin" ? "default" : "secondary"}>
                    {user.role}
                  </Badge>
                  <Badge variant={user.is_active ? "default" : "destructive"}>
                    {user.is_active ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">
                  Created {formatDate(user.created_at)}
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleUser(user.id, user.is_active)}
                  className="mt-2 text-xs text-muted-foreground hover:text-foreground"
                >
                  <UserX className="mr-1 h-4 w-4" />
                  {user.is_active ? "Deactivate" : "Activate"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
