import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { DataFetchError } from "@/components/shared/data-fetch-error";
import { BranchRequired } from "@/components/shared/branch-required";
import { AttendanceMarking, type RosterClass, type RosterStudent } from "./attendance-marking";
import { loadRoster } from "@/lib/roster";
import { requireAdminScope, runSchoolQuery } from "@/lib/server-data";

export default async function AttendancePage() {
  const { scope } = await requireAdminScope();

  if (!scope.branchId) {
    return (
      <PageWrapper>
        <PageHeader title="Attendance" description="Daily registers are kept per campus." />
        <BranchRequired action="mark attendance" />
      </PageWrapper>
    );
  }

  let data: { classes: RosterClass[]; students: RosterStudent[] } = { classes: [], students: [] };
  let error: string | null = null;
  try {
    data = await runSchoolQuery("attendance.roster", scope.schoolId, () => loadRoster({ branchId: scope.branchId! }));
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load attendance roster";
  }

  return (
    <PageWrapper>
      <PageHeader title="Attendance" description="Pick a class and date, tap each student's status, then save. Saved days re-open pre-filled." />
      {error ? <DataFetchError message={error} /> : <AttendanceMarking classes={data.classes} students={data.students} />}
    </PageWrapper>
  );
}
