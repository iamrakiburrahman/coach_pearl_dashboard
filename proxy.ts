import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const accessToken = request.cookies.get("access_token")?.value;
  const refreshToken = request.cookies.get("refresh_token")?.value;

  // Protect /dashboard routes: if neither access nor refresh token exists, redirect to login
  if (pathname.startsWith("/dashboard")) {
    if (!accessToken && !refreshToken) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  // If user already has an active access token and visits the login page '/', redirect to /dashboard
  if (pathname === "/") {
    if (accessToken) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, icon.png, logo.png, or static asset extensions
     */
    "/((?!api|_next/static|_next/image|favicon.ico|icon.png|logo.png|.*\\.(?:png|jpg|jpeg|gif|webp|svg)).*)",
  ],
};
