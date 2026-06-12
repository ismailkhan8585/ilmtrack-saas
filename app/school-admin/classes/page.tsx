import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { DataFetchError } from "@/components/shared/data-fetch-error";
import { ClassesManager } from "./classes-manager";
import { prisma } from "@/lib/prisma";
import { requireSchoolSession, runSchoolQuery } from "@/lib/server-data";

export const dynamic = "force-dynamic";

export default async function ClassesPage() {
  let classes: Awaited<ReturnType<typeof loadClasses>> = [];
  let error: string | null = null;

  try {
    const session = await requireSchoolSession();
    classes = await loadClasses(session.user.schoolId);
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load classes";
  }

  return (
    <PageWrapper>
      <PageHeader title="Classes" description="Manage classes and sections" />
      {error ? (
        <DataFetchError message={error} />
      ) : (
        <ClassesManager initial={classes} />
      )}
    </PageWrapper>
  );
}

async function loadClasses(schoolId: string) {
  return runSchoolQuery("classes.list", schoolId, () =>
    prisma.class.findMany({
      where: { schoolId },
      include: {
        sections: {
          include: { _count: { select: { students: true } } },
        },
        _count: { select: { students: true } },
      },
      orderBy: { name: "asc" },
    })
  );
}
