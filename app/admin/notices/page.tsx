import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { NoticesBoard } from "./notices-board";
import { prisma } from "@/lib/prisma";
import { listBranches, requireAdminScope } from "@/lib/server-data";

export default async function NoticesPage() {
  const { scope } = await requireAdminScope();

  const [notices, branches] = await Promise.all([
    prisma.notice.findMany({
      where: {
        schoolId: scope.schoolId,
        ...(scope.branchId ? { OR: [{ branchId: null }, { branchId: scope.branchId }] } : {}),
      },
      include: { branch: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    scope.isOwner ? listBranches(scope.schoolId) : Promise.resolve([]),
  ]);

  const serialized = notices.map((n) => ({
    id: n.id,
    title: n.title,
    body: n.body,
    createdAt: n.createdAt.toISOString(),
    targetRole: n.targetRole,
    branch: n.branch,
    branchId: n.branchId,
  }));

  return (
    <PageWrapper>
      <PageHeader title="Notice board" description="Post announcements to a campus or the whole school. They appear instantly in parent, student and teacher portals." />
      <NoticesBoard
        initial={serialized}
        isOwner={scope.isOwner}
        activeBranchId={scope.branchId}
        branches={branches.filter((b) => b.isActive).map((b) => ({ id: b.id, name: b.name }))}
      />
    </PageWrapper>
  );
}
