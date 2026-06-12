import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { TimetableManager } from "./timetable-manager";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function TimetablePage() {
  const session = await auth();
  const schoolId = session?.user.schoolId;

  const [classes, subjects, teachers] = schoolId
    ? await Promise.all([
        prisma.class.findMany({ where: { schoolId }, orderBy: { name: "asc" } }),
        prisma.subject.findMany({ where: { schoolId } }),
        prisma.teacher.findMany({
          where: { schoolId },
          include: { user: { select: { name: true } } },
        }),
      ])
    : [[], [], []];

  return (
    <PageWrapper>
      <PageHeader title="Timetable" description="Build class schedules by day and period" />
      <TimetableManager classes={classes} subjects={subjects} teachers={teachers} />
    </PageWrapper>
  );
}
