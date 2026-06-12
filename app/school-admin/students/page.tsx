import Link from "next/link";
import { Plus } from "lucide-react";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { DataFetchError } from "@/components/shared/data-fetch-error";
import { StudentsTable } from "./students-table";
import { prisma } from "@/lib/prisma";
import { maskCnic } from "@/lib/utils";
import { requireSchoolSession, runSchoolQuery } from "@/lib/server-data";

export const dynamic = "force-dynamic";

export default async function StudentsPage() {
  let students: Awaited<ReturnType<typeof loadStudents>> = [];
  let error: string | null = null;

  try {
    const session = await requireSchoolSession();
    students = await loadStudents(session.user.schoolId);
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load students";
  }

  return (
    <PageWrapper>
      <PageHeader
        title="Students"
        description="Manage student records, enrollment, and profiles"
        action={
          <Button asChild disabled={!!error}>
            <Link href="/school-admin/students/new">
              <Plus className="h-4 w-4" /> Add Student
            </Link>
          </Button>
        }
      />
      {error ? (
        <DataFetchError message={error} />
      ) : (
        <StudentsTable students={students} />
      )}
    </PageWrapper>
  );
}

async function loadStudents(schoolId: string) {
  const rows = await runSchoolQuery("students.list", schoolId, () =>
    prisma.student.findMany({
      where: { schoolId },
      take: 50,
      orderBy: { createdAt: "desc" },
      include: { class: true, section: true },
    })
  );
  return rows.map((s) => ({ ...s, cnic: maskCnic(s.cnic) }));
}
