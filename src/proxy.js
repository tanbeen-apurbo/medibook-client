import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

// proxy.js runs BEFORE protected pages are rendered.
// It is the frontend gate for private routes. The Express API has its
// own JWT + role checks, so this is convenience + UX, not the only lock.
//
// If the visitor is not signed in we send them to /login and remember
// where they wanted to go, so we can send them back after login.
export async function proxy(request) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session?.user) {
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
