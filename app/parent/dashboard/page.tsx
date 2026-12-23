import { ParentFrame } from "@/components/portal/parent-frame";
import { StudentOverview } from "@/components/portal/overview";
import { loadAttendance, loadFees, loadPortalNotices, loadResults } from "@/lib/student-portal";
import { timeGreeting } from "@/lib/utils";

export default async function ParentDashboardPage({ searchParams }: { searchParams: Promise<{ child?: string }> }) {
  const { child } = await searchParams;
  return (
    <ParentFrame
      requested={child}
      greeting={(name) => `${timeGreeting()}, ${name} — here's how your child is doing`}
      render={async (student, query) => {
        const [attendance, fees, exams, notices] = await Promise.all([
          loadAttendance(student.id),
          loadFees(student.id),
          loadResults(student.id),
          loadPortalNotices({ schoolId: student.schoolId, branchIds: [student.branchId], role: "PARENT" }),
        ]);
        return <StudentOverview base="/parent" query={query} attendance={attendance} fees={fees} exams={exams} notices={notices} />;
      }}
    />
  );
}
