import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { DataFetchError } from "@/components/shared/data-fetch-error";
import { ClassesManager, type ClassData, type TeacherOption } from "./classes-manager";
import { prisma } from "@/lib/prisma";
import { scopeWhere } from "@/lib/scope";
import { requireAdminScope, runSchoolQuery } from "@/lib/server-data";

export default async function ClassesPage() {
  const { scope } = await requireAdminScope();
  let classes: ClassData[] = [];
  let teachers: TeacherOption[] = [];
  let error: string | null = null;

  try {
    [classes, teachers] = await runSchoolQuery("classes.list", scope.schoolId, () =>
      Promise.all([
        prisma.class.findMany({
          where: scopeWhere(scope),
          include: {
            branch: { select: { name: true } },
            sections: {
              include: {
                _count: { select: { students: true } },
                teacher: { select: { user: { select: { name: true } } } },
              },
              orderBy: { name: "asc" },
            },
            _count: { select: { students: true, subjects: true } },
          },
        }),
        prisma.teacher.findMany({
          where: scopeWhere(scope),
          select: { id: true, branchId: true, user: { select: { name: true } } },
          orderBy: { user: { name: "asc" } },
        }),
      ])
    );
    classes.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load classes";
  }

  return (
    <PageWrapper>
      <PageHeader title="Classes & sections" description="Set up the classes taught at each campus, split them into sections and assign class teachers." />
      {error ? (
        <DataFetchError message={error} />
      ) : (
        <ClassesManager initial={classes} teachers={teachers} canCreate={!!scope.branchId} showBranch={!scope.branchId} />
      )}
    </PageWrapper>
  );
}
