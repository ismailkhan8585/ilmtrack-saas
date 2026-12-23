import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { FeeCollectionForm, type StudentResult } from "./fee-collection-form";
import { prisma } from "@/lib/prisma";
import { scopeWhere } from "@/lib/scope";
import { requireAdminScope } from "@/lib/server-data";

export default async function FeeCollectPage({ searchParams }: { searchParams: Promise<{ student?: string }> }) {
  const [{ scope }, { student: studentParam }] = await Promise.all([requireAdminScope(), searchParams]);

  let initialStudent: StudentResult | null = null;
  if (studentParam) {
    initialStudent = await prisma.student.findFirst({
      where: { id: studentParam, ...scopeWhere(scope) },
      select: {
        id: true,
        studentId: true,
        name: true,
        photo: true,
        fatherName: true,
        class: { select: { name: true } },
        section: { select: { name: true } },
        branch: { select: { name: true } },
      },
    });
  }

  return (
    <PageWrapper>
      <PageHeader
        title="Collect fee"
        description="Find the student, tick the months being paid, and print a receipt — in under a minute."
      />
      <FeeCollectionForm initialStudent={initialStudent} showBranch={!scope.branchId} />
    </PageWrapper>
  );
}
