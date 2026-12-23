import { CalendarX } from "lucide-react";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { NoProfile } from "@/components/shared/no-profile";
import { AttendanceMarking } from "@/app/admin/attendance/attendance-marking";
import { getTeacherProfile } from "@/lib/portal";
import { loadRoster } from "@/lib/roster";
import { requirePageScope } from "@/lib/server-data";

export default async function TeacherAttendancePage() {
  const { session } = await requirePageScope();
  const teacher = await getTeacherProfile(session.user.id);

  if (!teacher) {
    return (
      <PageWrapper>
        <NoProfile what="teacher" />
      </PageWrapper>
    );
  }

  const roster = teacher.sectionIds.length ? await loadRoster({ branchId: teacher.branchId, sectionIds: teacher.sectionIds }) : null;

  return (
    <PageWrapper>
      <PageHeader title="Attendance" description="Mark the daily register for the sections you lead. Saved days re-open pre-filled." />
      {roster ? (
        <AttendanceMarking classes={roster.classes} students={roster.students} />
      ) : (
        <div className="rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900">
          <EmptyState icon={CalendarX} title="No sections assigned" description="Ask your campus admin to make you class teacher of a section to mark its attendance." />
        </div>
      )}
    </PageWrapper>
  );
}
