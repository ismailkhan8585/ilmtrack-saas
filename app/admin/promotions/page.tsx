import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { DataFetchError } from "@/components/shared/data-fetch-error";
import { prisma } from "@/lib/prisma";
import { listClassOptions, type ClassOption } from "@/lib/class-options";
import { requireAdminScope, runSchoolQuery } from "@/lib/server-data";
import { PromotionSheet } from "./promotion-sheet";

export default async function PromotionsPage() {
  const { scope } = await requireAdminScope();
  let classes: ClassOption[] = [];
  let sessionName: string | null = null;
  let error: string | null = null;
  try {
    const [c, s] = await runSchoolQuery("promotions", scope.schoolId, () =>
      Promise.all([
        listClassOptions(scope),
        prisma.academicSession.findFirst({ where: { schoolId: scope.schoolId, isCurrent: true }, select: { name: true } }),
      ])
    );
    classes = c;
    sessionName = s?.name ?? null;
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load classes";
  }

  return (
    <PageWrapper>
      <PageHeader title="Year-end Promotion" description="Move a whole class up in one step, hold back anyone who needs another year, and pass out the final class." />
      {error ? <DataFetchError message={error} /> : <PromotionSheet classes={classes} sessionName={sessionName} />}
    </PageWrapper>
  );
}
