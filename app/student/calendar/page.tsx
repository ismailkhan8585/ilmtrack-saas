import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { CalendarView } from "@/components/portal/calendar-view";
import { loadEvents } from "@/lib/student-portal";
import { requirePageScope } from "@/lib/server-data";

export default async function CalendarPage() {
  const { scope } = await requirePageScope();
  const events = await loadEvents(scope.schoolId, scope.branchId ? [scope.branchId] : []);
  return (
    <PageWrapper>
      <PageHeader title="School calendar" description="Holidays, functions, exams and parent meetings." />
      <CalendarView events={events} />
    </PageWrapper>
  );
}
