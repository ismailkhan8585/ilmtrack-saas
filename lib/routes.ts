import type { UserRole } from "@prisma/client";

export const roleDashboardPaths: Record<UserRole, string> = {
  SUPER_ADMIN: "/super-admin/dashboard",
  SCHOOL_ADMIN: "/school-admin/dashboard",
  TEACHER: "/teacher/dashboard",
  PARENT: "/parent/dashboard",
  STUDENT: "/student/dashboard",
};

export function getDashboardPath(role: UserRole): string {
  return roleDashboardPaths[role];
}
