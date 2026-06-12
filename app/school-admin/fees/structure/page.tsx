import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { FeeStructureManager } from "./fee-structure-manager";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function FeeStructurePage() {
  const session = await auth();
  const schoolId = session?.user.schoolId;

  const [structures, classes] = schoolId
    ? await Promise.all([
        prisma.feeStructure.findMany({
          where: { schoolId },
          include: { class: { select: { name: true } } },
        }),
        prisma.class.findMany({ where: { schoolId }, orderBy: { name: "asc" } }),
      ])
    : [[], []];

  return (
    <PageWrapper>
      <PageHeader title="Fee Structure" description="Define fees per class and generate monthly bills" />
      <FeeStructureManager initial={structures} classes={classes} />
    </PageWrapper>
  );
}
