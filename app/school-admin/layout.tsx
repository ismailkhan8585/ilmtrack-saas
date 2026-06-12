import { redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { auth, getDashboardPath } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { QuickFab } from "@/components/layout/quick-fab";

export const dynamic = "force-dynamic";

export default async function SchoolAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== UserRole.SCHOOL_ADMIN) {
    redirect(getDashboardPath(session.user.role));
  }

  if (!session.user.schoolId) {
    return (
      <div className="flex min-h-screen items-center justify-center p-8">
        <div className="max-w-md rounded-xl border border-amber-200 bg-amber-50 p-6 text-center text-amber-900">
          <h1 className="text-lg font-semibold">School not assigned</h1>
          <p className="mt-2 text-sm">
            Your admin account is not linked to a school. Contact the platform
            super admin to assign your school, then sign in again.
          </p>
        </div>
      </div>
    );
  }

  let schoolName = "My School";
  let plan = "Standard";
  if (session.user.schoolId) {
    const school = await prisma.school.findUnique({
      where: { id: session.user.schoolId },
      select: { name: true, plan: true },
    });
    if (school) {
      schoolName = school.name;
      plan = school.plan;
    }
  }

  return (
    <DashboardShell
      role={UserRole.SCHOOL_ADMIN}
      user={session.user}
      schoolName={schoolName}
      plan={plan}
    >
      {children}
      <QuickFab />
    </DashboardShell>
  );
}
