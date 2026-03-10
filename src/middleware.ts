import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/* ──────────────────────────────────────────────────────────────
   Middleware – admin route protection via cookie check.
   
   The admin_session cookie is set by the /api/auth/login route
   when an admin user logs in with a valid phone + PIN.
   ────────────────────────────────────────────────────────────── */

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect admin API routes (except auth login)
  if (pathname.startsWith("/api/admin")) {
    const session = request.cookies.get("admin_session");
    if (!session?.value) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 },
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/admin/:path*"],
};
