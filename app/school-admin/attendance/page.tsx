import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { DataFetchError } from "@/components/shared/data-fetch-error";
import { AttendanceMarking } from "./attendance-marking";
import { prisma } from "@/lib/prisma";
import { requireSchoolSession, runSchoolQuery } from "@/lib/server-data";

export const dynamic = "force-dynamic";

export default async function AttendancePage() {
  let students: Awaited<ReturnType<typeof loadStudents>> = [];
  let error: string | null = null;

  try {
    const session = await requireSchoolSession();
    students = await loadStudents(session.user.schoolId);
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load attendance roster";
  }

  return (
    <PageWrapper>
      <PageHeader
        title="Attendance"
        description="Mark daily attendance for your class"
      />
      {error ? (
        <DataFetchError message={error} />
      ) : (
        <AttendanceMarking students={students} />
      )}
    </PageWrapper>
  );
}

async function loadStudents(schoolId: string) {
  return runSchoolQuery("attendance.students", schoolId, () =>
    prisma.student.findMany({
      where: { schoolId, status: "ACTIVE" },
      take: 40,
      select: { id: true, name: true, photo: true, studentId: true },
      orderBy: { name: "asc" },
    })
  );
}
