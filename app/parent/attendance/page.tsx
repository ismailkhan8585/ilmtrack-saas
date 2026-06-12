import { redirect } from "next/navigation";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { ParentAttendance } from "./parent-attendance";
import { auth } from "@/lib/auth";
import { getParentChildren } from "@/lib/portal";

export const dynamic = "force-dynamic";

export default async function ParentAttendancePage() {
  const session = await auth();
  if (!session?.user.schoolId) redirect("/login");
  const list = await getParentChildren(session.user.id, session.user.schoolId);

  return (
    <PageWrapper>
      <PageHeader title="Attendance" description="Your child's attendance record" />
      <ParentAttendance childList={list.map((c) => ({ id: c.id, name: c.name, studentId: c.studentId, class: c.class }))} />
    </PageWrapper>
  );
}
