import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { StatsCard } from "@/components/charts/stats-card";
import { auth } from "@/lib/auth";
import { getTeacherProfile } from "@/lib/portal";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function TeacherDashboardPage() {
  const session = await auth();
  const teacher = session ? await getTeacherProfile(session.user.id) : null;

  const sectionIds = teacher?.sections.map((s) => s.id) ?? [];
  const studentCount = sectionIds.length
    ? await prisma.student.count({
        where: { sectionId: { in: sectionIds }, status: "ACTIVE" },
      })
    : 0;

  return (
    <PageWrapper>
      <PageHeader
        title={`Welcome, ${session?.user.name ?? "Teacher"}`}
        description={teacher?.subjects.join(", ") ?? "Your teaching dashboard"}
      />
      <div className="grid gap-6 sm:grid-cols-3">
        <StatsCard title="My Students" value={studentCount} icon="Users" index={0} />
        <StatsCard title="Sections" value={teacher?.sections.length ?? 0} icon="CalendarCheck" index={1} />
        <StatsCard title="Subjects" value={teacher?.subjects.length ?? 0} icon="FileText" index={2} />
      </div>
    </PageWrapper>
  );
}
