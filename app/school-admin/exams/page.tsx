import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { ExamsManager } from "./exams-manager";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ExamsPage() {
  const session = await auth();
  const schoolId = session?.user.schoolId;

  const [exams, classes] = schoolId
    ? await Promise.all([
        prisma.exam.findMany({
          where: { schoolId },
          include: { class: { select: { name: true } } },
          orderBy: { startDate: "desc" },
        }),
        prisma.class.findMany({ where: { schoolId }, orderBy: { name: "asc" } }),
      ])
    : [[], []];

  const serialized = exams.map((e) => ({
    id: e.id,
    name: e.name,
    startDate: e.startDate.toISOString(),
    endDate: e.endDate.toISOString(),
    class: e.class,
  }));

  return (
    <PageWrapper>
      <PageHeader title="Exams" description="Schedule and manage examinations" />
      <ExamsManager initial={serialized} classes={classes} />
    </PageWrapper>
  );
}
