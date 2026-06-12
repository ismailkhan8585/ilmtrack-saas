import { redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { auth, getDashboardPath } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export const dynamic = "force-dynamic";

export default async function ParentLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== UserRole.PARENT) redirect(getDashboardPath(session.user.role));

  return (
    <DashboardShell role={UserRole.PARENT} user={session.user}>
      {children}
    </DashboardShell>
  );
}
