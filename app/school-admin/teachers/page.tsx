import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { DataFetchError } from "@/components/shared/data-fetch-error";
import { TeachersManager } from "./teachers-manager";
import { prisma } from "@/lib/prisma";
import { requireSchoolSession, runSchoolQuery } from "@/lib/server-data";

export const dynamic = "force-dynamic";

export default async function TeachersPage() {
  let teachers: Awaited<ReturnType<typeof loadTeachers>> = [];
  let error: string | null = null;

  try {
    const session = await requireSchoolSession();
    teachers = await loadTeachers(session.user.schoolId);
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load teachers";
  }

  return (
    <PageWrapper>
      <PageHeader title="Teachers" description="Manage teaching staff and assignments" />
      {error ? (
        <DataFetchError message={error} />
      ) : (
        <TeachersManager initial={teachers} />
      )}
    </PageWrapper>
  );
}

async function loadTeachers(schoolId: string) {
  return runSchoolQuery("teachers.list", schoolId, () =>
    prisma.teacher.findMany({
      where: { schoolId },
      include: { user: { select: { name: true, email: true, photo: true } } },
      orderBy: { createdAt: "desc" },
    })
  );
}
