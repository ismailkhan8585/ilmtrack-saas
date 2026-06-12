import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { TimetableGrid } from "@/components/timetable/timetable-grid";
import { auth } from "@/lib/auth";
import { getTeacherProfile } from "@/lib/portal";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function TeacherTimetablePage() {
  const session = await auth();
  const teacher = session ? await getTeacherProfile(session.user.id) : null;

  const slots = teacher
    ? await prisma.timetable.findMany({
        where: { teacherId: teacher.id },
        include: {
          subject: { select: { name: true } },
          class: { select: { name: true } },
          teacher: { include: { user: { select: { name: true } } } },
        },
        orderBy: [{ day: "asc" }, { period: "asc" }],
      })
    : [];

  return (
    <PageWrapper>
      <PageHeader title="My Timetable" />
      <TimetableGrid slots={slots} />
    </PageWrapper>
  );
}
