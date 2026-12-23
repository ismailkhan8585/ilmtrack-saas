import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { DataFetchError } from "@/components/shared/data-fetch-error";
import { TeachersManager, type Teacher } from "./teachers-manager";
import { prisma } from "@/lib/prisma";
import { scopeWhere } from "@/lib/scope";
import { requireAdminScope, runSchoolQuery } from "@/lib/server-data";

export default async function TeachersPage() {
  const { scope } = await requireAdminScope();
  let teachers: Teacher[] = [];
  let error: string | null = null;

  try {
    teachers = await runSchoolQuery("teachers.list", scope.schoolId, () =>
      prisma.teacher.findMany({
        where: scopeWhere(scope),
        include: {
          user: { select: { id: true, name: true, email: true, photo: true } },
          branch: { select: { name: true } },
          sections: { include: { class: { select: { name: true } } } },
          staff: { select: { salary: true, designation: true } },
        },
        orderBy: { createdAt: "desc" },
      })
    );
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load teachers";
  }

  return (
    <PageWrapper>
      <PageHeader title="Teachers" description="Your teaching staff, their subjects and the sections they lead. Each teacher gets their own portal login." />
      {error ? (
        <DataFetchError message={error} />
      ) : (
        <TeachersManager initial={teachers} canCreate={!!scope.branchId} showBranch={!scope.branchId} />
      )}
    </PageWrapper>
  );
}
