import Link from "next/link";
import { CalendarCheck, CalendarDays, UserCheck, UserX } from "lucide-react";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatsCard } from "@/components/charts/stats-card";
import { AttendanceTrendChart } from "@/components/charts/attendance-trend-chart";
import { AttendanceBreakdown } from "@/components/charts/attendance-breakdown";
import { Meter } from "@/components/charts/meter";
import { DataFetchError } from "@/components/shared/data-fetch-error";
import { loadAttendanceReport, type AttendanceReport } from "@/lib/reports";
import { requireAdminScope, runSchoolQuery } from "@/lib/server-data";
import { cn } from "@/lib/utils";

const RANGES = [7, 30, 90];

export default async function AttendanceReportPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const [{ scope }, params] = await Promise.all([requireAdminScope(), searchParams]);
  const days = RANGES.includes(Number(params.days)) ? Number(params.days) : 30;

  let report: AttendanceReport | null = null;
  let error: string | null = null;
  try {
    report = await runSchoolQuery("reports.attendance", scope.schoolId, () => loadAttendanceReport(scope, days));
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load report";
  }

  return (
    <PageWrapper>
      <PageHeader
        title="Attendance reports"
        description="Daily attendance rate and the classes that need attention."
        action={
          <div className="flex gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
            {RANGES.map((r) => (
              <Link
                key={r}
                href={`?days=${r}`}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                  r === days ? "bg-brand-500 text-white dark:bg-brand-300 dark:text-brand-950" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                )}
              >
                {r} days
              </Link>
            ))}
          </div>
        }
      />
      {error || !report ? (
        <DataFetchError message={error ?? "Failed to load report"} />
      ) : (
        <div className="space-y-6">
          <div className="stat-grid grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatsCard title="Attendance rate" value={report.summary.total ? `${report.summary.rate}%` : "—"} icon={CalendarCheck} tone="brand" hint="Present + late" />
            <StatsCard title="Present marks" value={report.summary.present + report.summary.late} icon={UserCheck} tone="emerald" hint={`${report.summary.late} late arrivals`} />
            <StatsCard title="Absences" value={report.summary.absent} icon={UserX} tone="rose" hint={`${report.summary.leave} on leave`} />
            <StatsCard title="School days recorded" value={report.summary.daysRecorded} icon={CalendarDays} tone="gold" hint={`in the last ${report.days} days`} />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Daily attendance rate</CardTitle>
              <CardDescription>Share of marked students present or late each school day.</CardDescription>
            </CardHeader>
            <AttendanceTrendChart data={report.daily} height={300} />
          </Card>

          <div className="grid gap-6 xl:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Overall breakdown</CardTitle>
                <CardDescription>All marks in the period.</CardDescription>
              </CardHeader>
              <AttendanceBreakdown
                counts={{
                  present: report.summary.present,
                  late: report.summary.late,
                  absent: report.summary.absent,
                  leave: report.summary.leave,
                  unmarked: 0,
                }}
              />
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>By class</CardTitle>
                <CardDescription>Lowest attendance first.</CardDescription>
              </CardHeader>
              {report.byClass.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">No attendance recorded in this period.</p>
              ) : (
                <ul className="space-y-3">
                  {report.byClass.map((c) => (
                    <li key={c.id}>
                      <div className="mb-1 flex justify-between text-sm">
                        <span className="font-medium">{c.name}</span>
                        <span className="tabular text-xs text-slate-500">{c.absent} absences</span>
                      </div>
                      <Meter value={c.rate} label={`${c.name} attendance`} tone={c.rate >= 85 ? "good" : "brand"} />
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </div>
      )}
    </PageWrapper>
  );
}
