import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { TimetableGrid } from "@/components/timetable/timetable-grid";
import { auth } from "@/lib/auth";
import { getStudentByUserId } from "@/lib/portal";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function StudentTimetablePage() {
  const session = await auth();
  const student = session ? await getStudentByUserId(session.user.id) : null;
  if (!student?.classId) redirect("/student/dashboard");

  const slots = await prisma.timetable.findMany({
    where: { classId: student.classId },
    include: {
      subject: { select: { name: true } },
      teacher: { include: { user: { select: { name: true } } } },
    },
    orderBy: [{ day: "asc" }, { period: "asc" }],
  });

  return (
    <PageWrapper>
      <PageHeader title="My Timetable" description={student.class?.name ?? ""} />
      <TimetableGrid slots={slots} />
    </PageWrapper>
  );
}
