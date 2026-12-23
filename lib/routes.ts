import type { UserRole } from "@prisma/client";

/**
 * Edge-safe role metadata (no Prisma runtime imports) — used by proxy.ts,
 * layouts, and client components alike.
 */

export const roleLabels: Record<UserRole, string> = {
  OWNER: "Owner",
  BRANCH_ADMIN: "Branch Admin",
  TEACHER: "Teacher",
  PARENT: "Parent",
  STUDENT: "Student",
};

/** URL prefix of the portal each role may use. */
export const rolePortalPrefix: Record<UserRole, string> = {
  OWNER: "/admin",
  BRANCH_ADMIN: "/admin",
  TEACHER: "/teacher",
  PARENT: "/parent",
  STUDENT: "/student",
};

export const roleDashboardPaths: Record<UserRole, string> = {
  OWNER: "/admin/dashboard",
  BRANCH_ADMIN: "/admin/dashboard",
  TEACHER: "/teacher/dashboard",
  PARENT: "/parent/dashboard",
  STUDENT: "/student/dashboard",
};

export const portalPrefixes = ["/admin", "/teacher", "/parent", "/student"] as const;

export function getDashboardPath(role: UserRole): string {
  return roleDashboardPaths[role] ?? "/login";
}

export function isAdminRole(role: UserRole | string | undefined | null): boolean {
  return role === "OWNER" || role === "BRANCH_ADMIN";
}
