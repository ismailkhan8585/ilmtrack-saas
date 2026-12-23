import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { LeavePanel } from "@/components/portal/leave-panel";
import { getParentView } from "@/lib/student-portal";
import { requirePageScope } from "@/lib/server-data";

export default async function ParentLeavePage() {
  const { session, scope } = await requirePageScope();
  const { children } = await getParentView(session.user.id, scope.schoolId);
  return (
    <PageWrapper>
      <PageHeader title="Apply for leave" description="Tell the school in advance. Once approved, those days are marked as Leave, not Absent." />
      <LeavePanel childOptions={children.map((c) => ({ id: c.id, name: c.name }))} />
    </PageWrapper>
  );
}
