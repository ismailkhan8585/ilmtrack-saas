import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { CalendarView } from "@/components/portal/calendar-view";
import { getParentView, loadEvents } from "@/lib/student-portal";
import { requirePageScope } from "@/lib/server-data";

export default async function ParentCalendarPage() {
  const { session, scope } = await requirePageScope();
  const { children } = await getParentView(session.user.id, scope.schoolId);
  const branchIds = [...new Set(children.map((c) => c.branchId))];
  const events = await loadEvents(scope.schoolId, branchIds);
  return (
    <PageWrapper>
      <PageHeader title="School calendar" description="Holidays, functions, exams and parent meetings." />
      <CalendarView events={events} showCampus={branchIds.length > 1} />
    </PageWrapper>
  );
}
