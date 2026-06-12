import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { SubjectsManager } from "./subjects-manager";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function SubjectsPage() {
  const session = await auth();
  const schoolId = session?.user.schoolId;

  const [subjects, classes] = schoolId
    ? await Promise.all([
        prisma.subject.findMany({
          where: { schoolId },
          include: { class: { select: { name: true } } },
          orderBy: { name: "asc" },
        }),
        prisma.class.findMany({ where: { schoolId }, orderBy: { name: "asc" } }),
      ])
    : [[], []];

  return (
    <PageWrapper>
      <PageHeader title="Subjects" description="Manage subjects per class" />
      <SubjectsManager initial={subjects} classes={classes} />
    </PageWrapper>
  );
}
