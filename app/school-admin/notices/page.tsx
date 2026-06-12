import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { NoticesBoard } from "./notices-board";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function NoticesPage() {
  const session = await auth();
  const notices = session?.user.schoolId
    ? await prisma.notice.findMany({
        where: { schoolId: session.user.schoolId },
        orderBy: { createdAt: "desc" },
        take: 20,
      })
    : [];

  const serialized = notices.map((n) => ({
    id: n.id,
    title: n.title,
    body: n.body,
    createdAt: n.createdAt.toISOString(),
    targetRole: n.targetRole,
  }));

  return (
    <PageWrapper>
      <PageHeader title="Notice Board" description="Announcements for students and parents" />
      <NoticesBoard initial={serialized} />
    </PageWrapper>
  );
}
