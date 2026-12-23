import { StudentFrame } from "@/components/portal/student-frame";
import { ResultsView } from "@/components/portal/results-view";
import { loadResults } from "@/lib/student-portal";

export default function StudentResultsPage() {
  return <StudentFrame render={async (s) => <ResultsView studentId={s.id} exams={await loadResults(s.id)} />} />;
}
