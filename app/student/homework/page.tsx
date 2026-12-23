import { StudentFrame } from "@/components/portal/student-frame";
import { HomeworkView } from "@/components/portal/homework-view";
import { loadHomework } from "@/lib/student-portal";

export default function StudentHomeworkPage() {
  return <StudentFrame render={async (s) => <HomeworkView items={await loadHomework(s)} />} />;
}
