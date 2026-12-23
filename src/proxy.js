import { NextResponse } from "next/server";

// proxy.js runs BEFORE protected pages are rendered.
// It is the frontend gate for private routes. The Express API has its
// own JWT + role checks, so this is convenience + UX, not the only lock.
//
// We only check that Better Auth's session cookie is present instead of
// loading the session from MongoDB here. On Vercel the proxy runs in a
// separate serverless handler whose MongoDB connection is closed between
// invocations ("MongoTopologyClosedError: Topology is closed"), which made
// every signed-in request fail with a 500. Stale or forged cookies are still
// rejected by the API (401), and the dashboard shell then redirects to
// /login?next=... — so private data stays protected.
const SESSION_COOKIE_NAMES = [
  "__Secure-better-auth.session_token", // HTTPS (production)
  "better-auth.session_token", // HTTP (localhost)
];

export function proxy(request) {
  const hasSessionCookie = SESSION_COOKIE_NAMES.some((name) =>
    Boolean(request.cookies.get(name)?.value),
  );

  if (!hasSessionCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set(
      "next",
      `${request.nextUrl.pathname}${request.nextUrl.search}`,
    );
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/book/:path*",
    "/payment/success",
    "/payment/receipt/:path*",
  ],
};
