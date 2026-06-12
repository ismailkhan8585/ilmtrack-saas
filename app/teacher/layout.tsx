import { redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { auth, getDashboardPath } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export const dynamic = "force-dynamic";

export default async function TeacherLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== UserRole.TEACHER) redirect(getDashboardPath(session.user.role));

  return (
    <DashboardShell role={UserRole.TEACHER} user={session.user}>
      {children}
    </DashboardShell>
  );
}
