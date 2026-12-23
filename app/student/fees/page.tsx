import { StudentFrame } from "@/components/portal/student-frame";
import { FeesView } from "@/components/portal/fees-view";
import { loadFees } from "@/lib/student-portal";

export default function StudentFeesPage() {
  return <StudentFrame render={async (s) => <FeesView data={await loadFees(s.id)} />} />;
}
