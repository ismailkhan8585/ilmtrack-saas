import { NextResponse } from "next/server";
import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";
import { UserRole } from "@prisma/client";
import { roleDashboardPaths } from "@/lib/routes";

/** Edge middleware — must NOT import Prisma or lib/auth.ts */
const { auth } = NextAuth(authConfig);

const publicPaths = ["/", "/login", "/forgot-password"];

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  const isPublic =
    publicPaths.includes(pathname) ||
    pathname.startsWith("/api/auth") ||
    pathname === "/sitemap.xml" ||
    pathname === "/robots.txt";

  if (isPublic) {
    if (session?.user && (pathname === "/login" || pathname === "/")) {
      const role = session.user.role as UserRole;
      const dashboard = roleDashboardPaths[role] ?? "/school-admin/dashboard";
      return NextResponse.redirect(new URL(dashboard, req.url));
    }
    return NextResponse.next();
  }

  if (!session?.user) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const userRole = session.user.role as UserRole;
  const allowedPrefix = roleDashboardPaths[userRole]?.replace("/dashboard", "") ?? "/school-admin";

  if (pathname.startsWith("/api/") && !pathname.startsWith("/api/auth")) {
    return NextResponse.next();
  }

  const isSuperAdminRoute = pathname.startsWith("/super-admin");
  const isRoleRoute = pathname.startsWith(allowedPrefix);

  if (userRole === UserRole.SUPER_ADMIN && isSuperAdminRoute) {
    return NextResponse.next();
  }

  if (userRole !== UserRole.SUPER_ADMIN && isSuperAdminRoute) {
    return NextResponse.redirect(
      new URL(`${allowedPrefix}/dashboard`, req.url)
    );
  }

  if (
    pathname.startsWith("/school-admin") ||
    pathname.startsWith("/teacher") ||
    pathname.startsWith("/parent") ||
    pathname.startsWith("/student") ||
    pathname.startsWith("/super-admin")
  ) {
    if (!isRoleRoute) {
      return NextResponse.redirect(
        new URL(`${allowedPrefix}/dashboard`, req.url)
      );
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
