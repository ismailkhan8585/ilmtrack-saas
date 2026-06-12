import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { AttendanceMarking } from "@/app/school-admin/attendance/attendance-marking";
import { auth } from "@/lib/auth";
import { getTeacherProfile } from "@/lib/portal";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function TeacherAttendancePage() {
  const session = await auth();
  const teacher = session ? await getTeacherProfile(session.user.id) : null;
  const sectionIds = teacher?.sections.map((s) => s.id) ?? [];

  const students = sectionIds.length
    ? await prisma.student.findMany({
        where: { sectionId: { in: sectionIds }, status: "ACTIVE" },
        select: { id: true, name: true, photo: true, studentId: true },
        orderBy: { name: "asc" },
      })
    : [];

  return (
    <PageWrapper>
      <PageHeader title="Mark Attendance" description="Your assigned sections" />
      <AttendanceMarking students={students} />
    </PageWrapper>
  );
}
