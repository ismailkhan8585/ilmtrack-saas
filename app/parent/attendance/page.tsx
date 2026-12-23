import { ParentFrame } from "@/components/portal/parent-frame";
import { AttendanceView } from "@/components/portal/attendance-view";
import { loadAttendance } from "@/lib/student-portal";

export default async function ParentAttendancePage({ searchParams }: { searchParams: Promise<{ child?: string }> }) {
  const { child } = await searchParams;
  return <ParentFrame requested={child} render={async (s) => <AttendanceView data={await loadAttendance(s.id)} />} />;
}
