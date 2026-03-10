/* ──────────────────────────────────────────────────────────────
   Providers – wraps the app with necessary context providers.
   ────────────────────────────────────────────────────────────── */

"use client";

import { Toaster } from "sonner";

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <>
      {children}
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: "#1a1a1a",
            color: "#f5f5f5",
            border: "1px solid #333",
          },
        }}
      />
    </>
  );
}
