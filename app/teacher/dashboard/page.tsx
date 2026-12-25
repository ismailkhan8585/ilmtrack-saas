import Link from "next/link";
import { ArrowRight, BookOpen, CalendarCheck, CalendarClock, ClipboardCheck, Users } from "lucide-react";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { StatsCard } from "@/components/charts/stats-card";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { NoProfile } from "@/components/shared/no-profile";
import { NoticeCard } from "@/components/notices/notice-card";
import { prisma } from "@/lib/prisma";
import { getTeacherProfile } from "@/lib/portal";
import { requirePageScope } from "@/lib/server-data";
import { longToday, timeGreeting, toDateInputValue } from "@/lib/utils";

export default async function TeacherDashboardPage() {
  const { session } = await requirePageScope();
  const teacher = await getTeacherProfile(session.user.id);
  if (!teacher) {
    return (
      <PageWrapper>
        <NoProfile what="teacher" />
      </PageWrapper>
    );
  }

  const weekday = (new Date().getDay() + 6) % 7; // Monday = 0
  const dateKey = new Date(toDateInputValue());

  const [studentCount, todaySlots, markedToday, notices] = await Promise.all([
    teacher.sectionIds.length
      ? prisma.student.count({ where: { sectionId: { in: teacher.sectionIds }, status: "ACTIVE" } })
      : Promise.resolve(0),
    prisma.timetable.findMany({
      where: { teacherId: teacher.id, day: weekday },
      include: { subject: { select: { name: true } }, class: { select: { name: true } } },
      orderBy: { period: "asc" },
    }),
    teacher.sectionIds.length
      ? prisma.attendance.count({ where: { date: dateKey, student: { sectionId: { in: teacher.sectionIds } } } })
      : Promise.resolve(0),
    prisma.notice.findMany({
      where: {
        schoolId: teacher.schoolId,
        AND: [
          { OR: [{ branchId: null }, { branchId: teacher.branchId }] },
          { OR: [{ targetRole: null }, { targetRole: "TEACHER" }] },
        ],
      },
      include: { branch: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
  ]);

  const attendanceDone = studentCount > 0 && markedToday >= studentCount;

  return (
    <PageWrapper>
      <PageHeader
        eyebrow={`${teacher.branch.name} · ${longToday()}`}
        title={`${timeGreeting()}, ${session.user.name.split(" ")[0]}`}
        description={teacher.subjects.length ? `Teaching ${teacher.subjects.join(", ")}` : "Here's your day at a glance."}
        action={
          teacher.sectionIds.length > 0 && (
            <Button variant={attendanceDone ? "secondary" : "gold"} asChild>
              <Link href="/teacher/attendance">
                <CalendarCheck className="h-4 w-4" /> {attendanceDone ? "Review attendance" : "Mark today's attendance"}
              </Link>
            </Button>
          )
        }
      />

      <div className="stat-grid grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard title="My students" value={studentCount} icon={Users} tone="brand" hint="In sections you lead" />
        <StatsCard title="Sections" value={teacher.sections.length} icon={BookOpen} tone="violet" hint="As class teacher" />
        <StatsCard title="Periods today" value={todaySlots.length} icon={CalendarClock} tone="gold" />
        <StatsCard
          title="Today's register"
          value={studentCount ? `${Math.min(markedToday, studentCount)}/${studentCount}` : "—"}
          icon={ClipboardCheck}
          tone={attendanceDone ? "emerald" : "rose"}
          hint={studentCount ? (attendanceDone ? "All marked" : "Still to mark") : "No sections assigned"}
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Today&apos;s schedule</CardTitle>
            <Link href="/teacher/timetable" className="flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-200">
              Full week <ArrowRight className="h-4 w-4" />
            </Link>
          </CardHeader>
          {todaySlots.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">No periods scheduled for you today.</p>
          ) : (
            <ol className="relative space-y-3 border-l-2 border-slate-100 pl-5 dark:border-slate-800">
              {todaySlots.map((s) => (
                <li key={s.id} className="relative">
                  <span className="absolute -left-[27px] top-3 h-3 w-3 rounded-full border-2 border-white bg-brand-500 dark:border-slate-900" />
                  <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/60">
                    <div>
                      <p className="font-semibold">{s.subject.name}</p>
                      <p className="text-sm text-slate-500">
                        {s.class.name} · Period {s.period}
                      </p>
                    </div>
                    <p className="tabular text-sm font-medium text-slate-600 dark:text-slate-300">
                      {s.startTime}–{s.endTime}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>My sections</CardTitle>
          </CardHeader>
          {teacher.sections.length === 0 ? (
            <p className="text-sm text-slate-500">You aren&apos;t class teacher of any section yet.</p>
          ) : (
            <ul className="space-y-2">
              {teacher.sections.map((s) => (
                <li key={s.id} className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3 dark:border-slate-800">
                  <span className="font-medium">
                    {s.class.name} · {s.name}
                  </span>
                  <span className="tabular text-sm text-slate-500">{s._count.students} students</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {notices.length > 0 && (
        <div className="mt-6 space-y-3">
          <h2 className="font-display text-lg font-semibold">Latest notices</h2>
          {notices.map((n) => (
            <NoticeCard key={n.id} notice={{ ...n, createdAt: n.createdAt.toISOString() }} />
          ))}
        </div>
      )}
    </PageWrapper>
  );
}
