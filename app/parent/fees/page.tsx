import { ParentFrame } from "@/components/portal/parent-frame";
import { FeesView } from "@/components/portal/fees-view";
import { prisma } from "@/lib/prisma";
import { loadFees } from "@/lib/student-portal";

export default async function ParentFeesPage({ searchParams }: { searchParams: Promise<{ child?: string }> }) {
  const { child } = await searchParams;
  return (
    <ParentFrame
      requested={child}
      render={async (s) => {
        const [data, branch] = await Promise.all([
          loadFees(s.id),
          prisma.branch.findUnique({ where: { id: s.branchId }, select: { phone: true } }),
        ]);
        return <FeesView data={data} contactPhone={branch?.phone} />;
      }}
    />
  );
}
