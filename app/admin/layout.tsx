import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getDashboardPath, isAdminRole } from "@/lib/routes";
import { resolveScope } from "@/lib/scope";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { isDemoMode } from "@/lib/demo";
import { QuickFab } from "@/components/layout/quick-fab";
import { AccountProblem } from "@/components/shared/account-problem";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!isAdminRole(session.user.role)) redirect(getDashboardPath(session.user.role));

  const scope = await resolveScope(session.user);
  if (!scope) {
    return (
      <AccountProblem
        title="Branch not assigned"
        message="Your admin account is not linked to a branch yet. Ask the school owner to assign you to a campus, then sign in again."
      />
    );
  }

  const [school, branches] = await Promise.all([
    prisma.school.findUnique({ where: { id: scope.schoolId }, select: { name: true } }),
    prisma.branch.findMany({
      where: { schoolId: scope.schoolId, ...(scope.isOwner ? {} : { id: scope.branchId ?? "" }) },
      orderBy: [{ isActive: "desc" }, { createdAt: "asc" }],
      select: { id: true, name: true, code: true, city: true, isActive: true },
    }),
  ]);

  const active = branches.find((b) => b.id === scope.branchId);

  return (
    <DashboardShell
      role={session.user.role}
      user={session.user}
      schoolName={school?.name ?? "School"}
      branchLabel={active?.name ?? "All branches"}
      demo={isDemoMode()}
      branchContext={{
        branches,
        activeBranchId: scope.branchId,
        canSwitch: scope.isOwner,
      }}
    >
      {children}
      <QuickFab />
    </DashboardShell>
  );
}
