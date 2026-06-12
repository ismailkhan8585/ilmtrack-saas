import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { ResultEntry } from "./result-entry";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ResultsPage() {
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
      <PageHeader
        title="Results"
        description="Enter marks per subject — grades calculate automatically"
      />
      <ResultEntry classes={classes} subjects={subjects} />
    </PageWrapper>
  );
}
