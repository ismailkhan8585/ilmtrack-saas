import { redirect } from "next/navigation";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { ParentResults } from "./parent-results";
import { auth } from "@/lib/auth";
import { getParentChildren } from "@/lib/portal";

export const dynamic = "force-dynamic";

export default async function ParentResultsPage() {
  const session = await auth();
  if (!session?.user.schoolId) redirect("/login");
  const list = await getParentChildren(session.user.id, session.user.schoolId);

  return (
    <PageWrapper>
      <PageHeader title="Results" description="Exam results and report cards" />
      <ParentResults childList={list.map((c) => ({ id: c.id, name: c.name, studentId: c.studentId, class: c.class }))} />
    </PageWrapper>
  );
}
