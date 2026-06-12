import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { StatsCard } from "@/components/charts/stats-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataFetchError } from "@/components/shared/data-fetch-error";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { requireSchoolSession, runSchoolQuery } from "@/lib/server-data";
import { DashboardCharts } from "./dashboard-charts";

export const dynamic = "force-dynamic";

export default async function SchoolAdminDashboardPage() {
  let session: Awaited<ReturnType<typeof requireSchoolSession>> | null = null;
  let stats = { students: 0, teachers: 0, feeCollected: 0, attendanceRate: 0 };
  let error: string | null = null;

  try {
    session = await requireSchoolSession();
    stats = await loadDashboardStats(session.user.schoolId);
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load dashboard";
  }

  return (
    <PageWrapper>
      <PageHeader
        title="Dashboard"
        description={`Welcome back, ${session?.user.name ?? "Admin"}`}
      />
      {error && (
        <div className="mb-6">
          <DataFetchError message={error} />
        </div>
      )}
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          title="Students"
          value={stats.students}
          trend="Active enrollments"
          trendUp
          icon="Users"
          index={0}
        />
        <StatsCard
          title="Teachers"
          value={stats.teachers}
          icon="GraduationCap"
          accentColor="border-purple-500"
          iconBg="bg-purple-500/10 text-purple-600"
          index={1}
        />
        <StatsCard
          title="Fee Collected"
          value={formatCurrency(stats.feeCollected)}
          icon="Wallet"
          accentColor="border-green-500"
          iconBg="bg-green-500/10 text-green-600"
          index={2}
        />
        <StatsCard
          title="Attendance Rate"
          value={`${stats.attendanceRate}%`}
          trend="Today"
          trendUp={stats.attendanceRate >= 80}
          icon="CalendarCheck"
          accentColor="border-gold-500"
          iconBg="bg-gold-500/20 text-gold-600"
          index={3}
        />
      </div>
      {!error && (
        <>
          <div className="mt-8">
            <DashboardCharts />
          </div>
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle  className="text-gray-900 dark:text-white">Recent Fee Transactions</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-500">
                  View full ledger in Fee Reports →
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle  className="text-gray-900 dark:text-white">Today&apos;s Notices</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-500">No new notices today.</p>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </PageWrapper>
  );
}

async function loadDashboardStats(schoolId: string) {
  const today = new Date(new Date().toISOString().split("T")[0]);

  return runSchoolQuery("dashboard.stats", schoolId, async () => {
    const [students, teachers, fees, present, total] = await Promise.all([
      prisma.student.count({ where: { schoolId, status: "ACTIVE" } }),
      prisma.teacher.count({ where: { schoolId } }),
      prisma.fee.aggregate({
        where: { schoolId, status: "PAID" },
        _sum: { amount: true },
      }),
      prisma.attendance.count({
        where: { schoolId, date: today, status: "PRESENT" },
      }),
      prisma.attendance.count({
        where: { schoolId, date: today },
      }),
    ]);

    return {
      students,
      teachers,
      feeCollected: fees._sum.amount ?? 0,
      attendanceRate:
        total > 0 ? Math.round((present / total) * 100) : 0,
    };
  });
}
