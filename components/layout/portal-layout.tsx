import { redirect } from "next/navigation";
import type { UserRole } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getDashboardPath } from "@/lib/routes";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { isDemoMode } from "@/lib/demo";

/** Shared layout for the teacher, parent and student portals. */
export async function PortalLayout({
  role,
  children,
}: {
  role: UserRole;
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== role) redirect(getDashboardPath(session.user.role));

  const [school, branch] = await Promise.all([
    session.user.schoolId
      ? prisma.school.findUnique({ where: { id: session.user.schoolId }, select: { name: true } })
      : null,
    session.user.branchId
      ? prisma.branch.findUnique({ where: { id: session.user.branchId }, select: { name: true } })
      : null,
  ]);

  return (
    <DashboardShell
      role={role}
      user={session.user}
      schoolName={school?.name ?? "School"}
      branchLabel={branch?.name ?? null}
      demo={isDemoMode()}
    >
      {children}
    </DashboardShell>
  );
}
