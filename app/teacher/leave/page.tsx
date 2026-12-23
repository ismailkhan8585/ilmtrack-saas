import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { LeavePanel } from "@/components/portal/leave-panel";

export default function TeacherLeavePage() {
  return (
    <PageWrapper>
      <PageHeader title="Apply for leave" description="Your campus office reviews applications. Approved days don't count as absences in payroll." />
      <LeavePanel />
    </PageWrapper>
  );
}
