import { StudentFrame } from "@/components/portal/student-frame";
import { AttendanceView } from "@/components/portal/attendance-view";
import { loadAttendance } from "@/lib/student-portal";

export default function StudentAttendancePage() {
  return <StudentFrame render={async (s) => <AttendanceView data={await loadAttendance(s.id)} />} />;
}
