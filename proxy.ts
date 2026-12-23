import { NextResponse } from "next/server";
import NextAuth from "next-auth";
import type { UserRole } from "@prisma/client";
import { authConfig } from "@/auth.config";
import { getDashboardPath, portalPrefixes, rolePortalPrefix } from "@/lib/routes";

/** Edge proxy — must NOT import Prisma or lib/auth.ts */
const { auth } = NextAuth(authConfig);

const publicPaths = ["/", "/login", "/forgot-password", "/school-management-software", "/llms.txt"];

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  const isPublic =
    publicPaths.includes(pathname) ||
    pathname.startsWith("/api/auth") ||
    pathname === "/api/admissions" ||
    pathname === "/api/leads" ||
    pathname === "/sitemap.xml" ||
    pathname === "/robots.txt" ||
    pathname.endsWith("/opengraph-image");

  if (isPublic) {
    // Signed-in users skip the sign-in screen.
    if (session?.user && pathname === "/login") {
      return NextResponse.redirect(
        new URL(getDashboardPath(session.user.role as UserRole), req.url)
      );
    }
    return NextResponse.next();
  }

  if (!session?.user) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // API routes enforce their own role + branch checks.
  if (pathname.startsWith("/api/")) return NextResponse.next();

  const role = session.user.role as UserRole;

  // Universal entry point: send each role to its own home.
  if (pathname === "/dashboard") {
    return NextResponse.redirect(new URL(getDashboardPath(role), req.url));
  }

  const ownPrefix = rolePortalPrefix[role];
  const inPortal = portalPrefixes.find(
    (prefix) => pathname === prefix || pathname.startsWith(prefix + "/")
  );
  if (inPortal && inPortal !== ownPrefix) {
    return NextResponse.redirect(new URL(getDashboardPath(role), req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
