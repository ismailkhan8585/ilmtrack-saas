import { redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { auth, getDashboardPath } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export const dynamic = "force-dynamic";

export default async function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== UserRole.SUPER_ADMIN) {
    redirect(getDashboardPath(session.user.role));
  }

  return (
    <DashboardShell
      role={UserRole.SUPER_ADMIN}
      user={session.user}
      schoolName="IlmTrack Platform"
      plan="Enterprise"
    >
      {children}
    </DashboardShell>
  );
}
