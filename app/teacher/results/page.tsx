import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { NoProfile } from "@/components/shared/no-profile";
import { ResultEntry } from "@/app/admin/results/result-entry";
import { getTeacherProfile } from "@/lib/portal";
import { loadResultSetup } from "@/lib/results-setup";
import { requirePageScope } from "@/lib/server-data";

export default async function TeacherResultsPage() {
  const { session } = await requirePageScope();
  const teacher = await getTeacherProfile(session.user.id);
  if (!teacher) {
    return (
      <PageWrapper>
        <NoProfile what="teacher" />
      </PageWrapper>
    );
  }

  const setup = await loadResultSetup({ schoolId: teacher.schoolId, branchId: teacher.branchId, classIds: teacher.classIds });

  return (
    <PageWrapper>
      <PageHeader title="Enter results" description="Marks entry for the classes you lead or teach. Grades are calculated automatically." />
      <ResultEntry setup={setup} />
    </PageWrapper>
  );
}
