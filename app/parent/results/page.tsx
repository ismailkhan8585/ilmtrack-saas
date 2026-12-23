import { ParentFrame } from "@/components/portal/parent-frame";
import { ResultsView } from "@/components/portal/results-view";
import { loadResults } from "@/lib/student-portal";

export default async function ParentResultsPage({ searchParams }: { searchParams: Promise<{ child?: string }> }) {
  const { child } = await searchParams;
  return <ParentFrame requested={child} render={async (s) => <ResultsView studentId={s.id} exams={await loadResults(s.id)} />} />;
}
