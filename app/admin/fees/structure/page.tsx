import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { DataFetchError } from "@/components/shared/data-fetch-error";
import { FeeStructureManager, type Structure } from "./fee-structure-manager";
import { prisma } from "@/lib/prisma";
import { scopeWhere } from "@/lib/scope";
import { listClassOptions, type ClassOption } from "@/lib/class-options";
import { requireAdminScope, runSchoolQuery } from "@/lib/server-data";

export default async function FeeStructurePage() {
  const { scope } = await requireAdminScope();
  let structures: Structure[] = [];
  let classes: ClassOption[] = [];
  let error: string | null = null;

  try {
    [structures, classes] = await runSchoolQuery("fees.structure", scope.schoolId, () =>
      Promise.all([
        prisma.feeStructure.findMany({
          where: scopeWhere(scope),
          select: { id: true, type: true, amount: true, classId: true },
          orderBy: { type: "asc" },
        }),
        listClassOptions(scope),
      ])
    );
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load fee structure";
  }

  return (
    <PageWrapper>
      <PageHeader
        title="Fee structure"
        description="Set each class's monthly charges, then generate the month's bills for every active student in one click."
      />
      {error ? (
        <DataFetchError message={error} />
      ) : (
        <FeeStructureManager initial={structures} classes={classes} allBranches={!scope.branchId} />
      )}
    </PageWrapper>
  );
}
