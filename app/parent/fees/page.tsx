import { redirect } from "next/navigation";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { ParentFees } from "./parent-fees";
import { auth } from "@/lib/auth";
import { getParentChildren } from "@/lib/portal";

export const dynamic = "force-dynamic";

export default async function ParentFeesPage() {
  const session = await auth();
  if (!session?.user.schoolId) redirect("/login");
  const children = await getParentChildren(session.user.id, session.user.schoolId);

  return (
    <PageWrapper>
      <PageHeader title="Fees" description="Fee status for your children" />
      <ParentFees childList={children.map((c) => ({ id: c.id, name: c.name, studentId: c.studentId, class: c.class }))} />
    </PageWrapper>
  );
}
