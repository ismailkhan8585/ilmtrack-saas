import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { SchoolsManager } from "./schools-manager";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function SuperAdminSchoolsPage() {
  const schools = await prisma.school.findMany({
    include: {
      _count: { select: { students: true, users: true, teachers: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <PageWrapper>
      <PageHeader title="Schools" description="Manage all schools on the IlmTrack platform" />
      <SchoolsManager initial={schools} />
    </PageWrapper>
  );
}
