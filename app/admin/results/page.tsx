import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { DataFetchError } from "@/components/shared/data-fetch-error";
import { ResultEntry } from "./result-entry";
import { loadResultSetup, type ResultSetup } from "@/lib/results-setup";
import { requireAdminScope, runSchoolQuery } from "@/lib/server-data";

export default async function ResultsPage({ searchParams }: { searchParams: Promise<{ exam?: string }> }) {
  const [{ scope }, { exam }] = await Promise.all([requireAdminScope(), searchParams]);
  let setup: ResultSetup | null = null;
  let error: string | null = null;

  try {
    setup = await runSchoolQuery("results.setup", scope.schoolId, () =>
      loadResultSetup({ schoolId: scope.schoolId, branchId: scope.branchId, showBranch: !scope.branchId })
    );
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load results setup";
  }

  return (
    <PageWrapper>
      <PageHeader title="Results" description="Enter marks per subject. Grades are calculated automatically and saved marks re-open for editing." />
      {error || !setup ? <DataFetchError message={error ?? "Failed to load"} /> : <ResultEntry setup={setup} initialExamId={exam} />}
    </PageWrapper>
  );
}
