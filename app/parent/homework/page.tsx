import { ParentFrame } from "@/components/portal/parent-frame";
import { HomeworkView } from "@/components/portal/homework-view";
import { loadHomework } from "@/lib/student-portal";

export default async function ParentHomeworkPage({ searchParams }: { searchParams: Promise<{ child?: string }> }) {
  const { child } = await searchParams;
  return <ParentFrame requested={child} render={async (s) => <HomeworkView items={await loadHomework(s)} />} />;
}
