/* ──────────────────────────────────────────────────────────────
   Supabase Database Type Shim

   Without running `supabase gen types`, the default generic
   resolves table rows to `never`, breaking every .insert(),
   .update(), .select(), etc.

   This defines all our tables with permissive Record types so
   the project compiles.

   TODO: Replace with generated types once the Supabase project
   is deployed: `npx supabase gen types typescript --project-id <id>`
   ────────────────────────────────────────────────────────────── */

// A permissive row type that allows any column access
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyRow = Record<string, any>;

// Helper to make a table definition
type PermissiveTable = {
  Row: AnyRow;
  Insert: AnyRow;
  Update: AnyRow;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      products: PermissiveTable;
      orders: PermissiveTable;
      order_items: PermissiveTable;
      coupons: PermissiveTable;
      admin_users: PermissiveTable;
      inventory: PermissiveTable;
    };
    Views: Record<string, never>;
    Functions: {
      increment_coupon_uses: {
        Args: { coupon_id: string };
        Returns: void;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
