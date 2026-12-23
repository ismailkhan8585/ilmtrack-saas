import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { BranchRequired } from "@/components/shared/branch-required";
import { requireAdminScope } from "@/lib/server-data";
import { StaffAttendance } from "./staff-attendance";

export default async function StaffAttendancePage() {
  const { scope } = await requireAdminScope();
  return (
    <PageWrapper>
      <PageHeader title="Staff Attendance" description="Daily register for teachers and support staff. Unexcused absences are deducted in payroll." />
      {scope.branchId ? <StaffAttendance /> : <BranchRequired action="mark staff attendance" />}
    </PageWrapper>
  );
}
