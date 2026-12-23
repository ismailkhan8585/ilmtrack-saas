import { StudentFrame } from "@/components/portal/student-frame";
import { StudentOverview } from "@/components/portal/overview";
import { loadAttendance, loadFees, loadPortalNotices, loadResults } from "@/lib/student-portal";
import { timeGreeting } from "@/lib/utils";

export default function StudentDashboardPage() {
  return (
    <StudentFrame
      greeting={timeGreeting()}
      render={async (s) => {
        const [attendance, fees, exams, notices] = await Promise.all([
          loadAttendance(s.id),
          loadFees(s.id),
          loadResults(s.id),
          loadPortalNotices({ schoolId: s.schoolId, branchIds: [s.branchId], role: "STUDENT" }),
        ]);
        return <StudentOverview base="/student" attendance={attendance} fees={fees} exams={exams} notices={notices} />;
      }}
    />
  );
}
