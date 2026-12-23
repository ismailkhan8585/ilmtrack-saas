import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { NoProfile } from "@/components/shared/no-profile";
import { TimetableGrid } from "@/components/timetable/timetable-grid";
import { getTeacherProfile } from "@/lib/portal";
import { prisma } from "@/lib/prisma";
import { requirePageScope } from "@/lib/server-data";

export default async function TeacherTimetablePage() {
  const { session } = await requirePageScope();
  const teacher = await getTeacherProfile(session.user.id);
  if (!teacher) {
    return (
      <PageWrapper>
        <NoProfile what="teacher" />
      </PageWrapper>
    );
  }

  const slots = await prisma.timetable.findMany({
    where: { teacherId: teacher.id },
    include: {
      subject: { select: { name: true } },
      class: { select: { name: true } },
      teacher: { include: { user: { select: { name: true } } } },
    },
    orderBy: [{ day: "asc" }, { period: "asc" }],
  });

  return (
    <PageWrapper>
      <PageHeader title="My timetable" description={`${slots.length} periods a week. Today is highlighted.`} />
      <Card className="p-4">
        <TimetableGrid slots={slots.map((s) => ({ ...s, teacher: null }))} showClass />
      </Card>
    </PageWrapper>
  );
}
