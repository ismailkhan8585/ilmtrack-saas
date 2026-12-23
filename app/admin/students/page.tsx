import Link from "next/link";
import { UserPlus } from "lucide-react";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { DataFetchError } from "@/components/shared/data-fetch-error";
import { StudentsTable, type StudentRow } from "./students-table";
import { prisma } from "@/lib/prisma";
import { maskCnic } from "@/lib/utils";
import { scopeWhere } from "@/lib/scope";
import { requireAdminScope, runSchoolQuery } from "@/lib/server-data";

export default async function StudentsPage() {
  const { scope } = await requireAdminScope();
  let students: StudentRow[] = [];
  let error: string | null = null;

  try {
    const rows = await runSchoolQuery("students.list", scope.schoolId, () =>
      prisma.student.findMany({
        where: scopeWhere(scope),
        take: 1000,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          studentId: true,
          name: true,
          fatherName: true,
          photo: true,
          phone: true,
          status: true,
          cnic: true,
          class: { select: { id: true, name: true } },
          section: { select: { name: true } },
          branch: { select: { name: true } },
        },
      })
    );
    students = rows.map((s) => ({ ...s, cnic: maskCnic(s.cnic) }));
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load students";
  }

  return (
    <PageWrapper>
      <PageHeader
        title="Students"
        description="Admissions, profiles, class placement and status — all in one place."
        action={
          <Button variant="gold" asChild>
            <Link href="/admin/students/new">
              <UserPlus className="h-4 w-4" /> New admission
            </Link>
          </Button>
        }
      />
      {error ? (
        <DataFetchError message={error} />
      ) : (
        <StudentsTable students={students} showBranch={!scope.branchId} />
      )}
    </PageWrapper>
  );
}
