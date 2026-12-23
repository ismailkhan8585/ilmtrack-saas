import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { DataFetchError } from "@/components/shared/data-fetch-error";
import { SubjectsManager, type Subject } from "./subjects-manager";
import { prisma } from "@/lib/prisma";
import { scopeWhere } from "@/lib/scope";
import { listClassOptions, type ClassOption } from "@/lib/class-options";
import { requireAdminScope, runSchoolQuery } from "@/lib/server-data";

export default async function SubjectsPage() {
  const { scope } = await requireAdminScope();
  let subjects: Subject[] = [];
  let classes: ClassOption[] = [];
  let error: string | null = null;

  try {
    [subjects, classes] = await runSchoolQuery("subjects.list", scope.schoolId, () =>
      Promise.all([
        prisma.subject.findMany({
          where: scopeWhere(scope),
          include: { class: { select: { name: true } }, branch: { select: { name: true } } },
          orderBy: { name: "asc" },
        }),
        listClassOptions(scope),
      ])
    );
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load subjects";
  }

  return (
    <PageWrapper>
      <PageHeader title="Subjects" description="Subjects taught per class. General subjects apply to every class at the campus." />
      {error ? (
        <DataFetchError message={error} />
      ) : (
        <SubjectsManager initial={subjects} classes={classes} hasBranch={!!scope.branchId} showBranch={!scope.branchId} />
      )}
    </PageWrapper>
  );
}
