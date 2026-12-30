import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const session = await auth();
  const role = session?.user?.role;
  const { pathname } = request.nextUrl;

  // Customer-only routes
  if (pathname === "/account" || pathname.startsWith("/account/")) {
    if (!session?.user) {
      const signInUrl = new URL("/signin", request.url);
      signInUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(signInUrl);
    }

    if (role !== "customer") {
      return NextResponse.redirect(
        new URL(role === "admin" ? "/admin" : "/signin", request.url)
      );
    }

    return NextResponse.next();
  }

  // Admin-only routes
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (!session?.user) {
      const adminSignInUrl = new URL("/sign-in", request.url);
      adminSignInUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(adminSignInUrl);
    }

    if (role !== "admin") {
      return NextResponse.redirect(new URL("/404", request.url));
    }

    return NextResponse.next();
  }

  // Guest-only customer auth routes
  if (pathname === "/signin" || pathname === "/signup") {
    if (role === "customer") {
      return NextResponse.redirect(new URL("/", request.url));
    }
    if (role === "admin") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return NextResponse.next();
  }

  // Admin sign-in route: redirect already-signed-in users to their portal
  if (pathname === "/sign-in") {
    if (role === "admin") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    if (role === "customer") {
      return NextResponse.redirect(new URL("/account", request.url));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/account",
    "/account/:path*",
    "/admin",
    "/admin/:path*",
    "/signin",
    "/signup",
    "/sign-in",
  ],
};
