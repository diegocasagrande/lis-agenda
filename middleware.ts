import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "@/lib/auth";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect /painel routes and API routes (except auth)
  const isProtectedPage = pathname.startsWith("/painel");
  const isProtectedApi =
    pathname.startsWith("/api/") &&
    !pathname.startsWith("/api/auth/login");

  if (isProtectedPage || isProtectedApi) {
    const token = request.cookies.get("lis-auth-token")?.value;

    if (!token) {
      if (isProtectedPage) {
        return NextResponse.redirect(new URL("/login", request.url));
      }
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload) {
      if (isProtectedPage) {
        const response = NextResponse.redirect(new URL("/login", request.url));
        response.cookies.delete("lis-auth-token");
        return response;
      }
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/painel/:path*", "/api/:path*"],
};
