/**
 * Route guard (Next 16 "proxy", formerly middleware).
 *
 * Every page except the auth pages needs a session: without the session cookie
 * the visitor is sent to /login straight away. The admin role is checked in
 * <AuthGuard> and — the real enforcement — by the API itself.
 *
 * The cookie is set by the API. Locally that works because cookies are shared
 * across ports on localhost; in production the API must set
 * COOKIE_DOMAIN=.yourdomain.com so this app (e.g. admin.yourdomain.com) can see it.
 */

import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "tb_refresh";

export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.next();
  }

  const loginUrl = new URL("/login", request.url);
  const { pathname, search } = request.nextUrl;
  if (pathname !== "/") loginUrl.searchParams.set("next", `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  // Everything except the auth pages (keep in sync with AUTH_PATHS), Next internals and static files.
  matcher: [
    "/((?!login|forgot-password|verify-otp|reset-password|invalid-otp|success|_next/|assets/|favicon\\.ico).*)",
  ],
};
