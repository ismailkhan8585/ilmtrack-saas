import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { DataFetchError } from "@/components/shared/data-fetch-error";
import { prisma } from "@/lib/prisma";
import { branchListInclude, type BranchWithStats } from "@/lib/branches";
import { requireOwnerScope, runSchoolQuery } from "@/lib/server-data";
import { BranchesManager } from "./branches-manager";

export default async function BranchesPage() {
  const { scope } = await requireOwnerScope();

  let branches: BranchWithStats[] = [];
  let error: string | null = null;
  try {
    branches = await runSchoolQuery("branches.list", scope.schoolId, () =>
      prisma.branch.findMany({
        where: { schoolId: scope.schoolId },
        include: branchListInclude,
        orderBy: [{ isActive: "desc" }, { createdAt: "asc" }],
      })
    );
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load branches";
  }

  return (
    <PageWrapper>
      <PageHeader
        eyebrow="Head office"
        title="Branches"
        description="Every campus of your school in one place. Add a branch, assign its admin, and keep contact details up to date."
      />
      {error ? (
        <DataFetchError message={error} />
      ) : (
        <BranchesManager initial={JSON.parse(JSON.stringify(branches))} activeBranchId={scope.branchId} />
      )}
    </PageWrapper>
  );
}
