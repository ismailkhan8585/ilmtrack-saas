import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { DataFetchError } from "@/components/shared/data-fetch-error";
import { ExamsManager, type Exam } from "./exams-manager";
import { prisma } from "@/lib/prisma";
import { scopeWhere } from "@/lib/scope";
import { listClassOptions, type ClassOption } from "@/lib/class-options";
import { requireAdminScope, runSchoolQuery } from "@/lib/server-data";

export default async function ExamsPage() {
  const { scope } = await requireAdminScope();
  let exams: Exam[] = [];
  let classes: ClassOption[] = [];
  let error: string | null = null;

  try {
    const [rows, cls] = await runSchoolQuery("exams.list", scope.schoolId, () =>
      Promise.all([
        prisma.exam.findMany({
          where: scopeWhere(scope),
          include: {
            class: { select: { name: true } },
            branch: { select: { name: true } },
            _count: { select: { results: true } },
          },
          orderBy: { startDate: "desc" },
        }),
        listClassOptions(scope),
      ])
    );
    classes = cls;
    exams = rows.map((e) => ({
      id: e.id,
      name: e.name,
      startDate: e.startDate.toISOString(),
      endDate: e.endDate.toISOString(),
      class: e.class,
      branch: e.branch,
      resultCount: e._count.results,
    }));
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load exams";
  }

  return (
    <PageWrapper>
      <PageHeader title="Exams" description="Schedule exams per class. Once scheduled, marks can be entered under Results." />
      {error ? <DataFetchError message={error} /> : <ExamsManager initial={exams} classes={classes} showBranch={!scope.branchId} />}
    </PageWrapper>
  );
}
