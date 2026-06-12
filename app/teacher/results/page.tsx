import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { ResultEntry } from "@/app/school-admin/results/result-entry";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function TeacherResultsPage() {
  const session = await auth();
  const schoolId = session?.user.schoolId;

  const [classes, subjects] = schoolId
    ? await Promise.all([
        prisma.class.findMany({ where: { schoolId }, orderBy: { name: "asc" } }),
        prisma.subject.findMany({ where: { schoolId }, orderBy: { name: "asc" } }),
      ])
    : [[], []];

  return (
    <PageWrapper>
      <PageHeader title="Enter Results" description="Marks entry for your subjects" />
      <ResultEntry classes={classes} subjects={subjects} />
    </PageWrapper>
  );
}
