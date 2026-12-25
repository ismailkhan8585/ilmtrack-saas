import Link from "next/link";
import { ArrowRight, Award, CalendarCheck, Megaphone, Wallet } from "lucide-react";
import { StatsCard } from "@/components/charts/stats-card";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { NoticeCard, type NoticeItem } from "@/components/notices/notice-card";
import type { ExamResult, loadAttendance, loadFees } from "@/lib/student-portal";
import { cn, formatCurrency } from "@/lib/utils";

const RECENT_DOT: Record<string, string> = {
  PRESENT: "bg-emerald-500",
  LATE: "bg-amber-500",
  ABSENT: "bg-red-500",
  LEAVE: "bg-indigo-500",
};

/** Shared overview for the parent and student dashboards. */
export function StudentOverview({
  base,
  query = "",
  attendance,
  fees,
  exams,
  notices,
}: {
  /** "/parent" or "/student" */
  base: string;
  query?: string;
  attendance: Awaited<ReturnType<typeof loadAttendance>>;
  fees: Awaited<ReturnType<typeof loadFees>>;
  exams: ExamResult[];
  notices: NoticeItem[];
}) {
  const latest = exams[0];
  const last14 = attendance.records.slice(-14);

  return (
    <div className="space-y-6">
      <div className="stat-grid grid gap-4 sm:grid-cols-3">
        <StatsCard
          title="Attendance"
          value={attendance.rate === null ? "—" : `${attendance.rate}%`}
          icon={CalendarCheck}
          tone="emerald"
          hint={`${attendance.counts.absent} absences in 90 days`}
        />
        <StatsCard
          title="Fees due"
          value={formatCurrency(fees.dueTotal)}
          icon={Wallet}
          tone={fees.dueTotal > 0 ? "rose" : "emerald"}
          hint={fees.dueTotal > 0 ? `${fees.dueCount} unpaid bills` : "All paid"}
        />
        <StatsCard
          title="Latest result"
          value={latest ? `${latest.percentage}%` : "—"}
          icon={Award}
          tone="gold"
          hint={latest ? latest.name : "No exams yet"}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Last two weeks</CardTitle>
            <Link href={`${base}/attendance${query}`} className="flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-200">
              Calendar <ArrowRight className="h-4 w-4" />
            </Link>
          </CardHeader>
          {last14.length === 0 ? (
            <p className="text-sm text-slate-500">No attendance recorded yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {last14.map((r) => {
                const d = new Date(r.date);
                return (
                  <div key={r.date} className="flex w-11 flex-col items-center gap-1.5 text-xs" title={`${r.date}: ${r.status}`}>
                    <span className="text-slate-400">{d.toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" }).slice(0, 2)}</span>
                    <span className={cn("tabular flex h-9 w-9 items-center justify-center rounded-xl font-semibold text-white", RECENT_DOT[r.status])}>
                      {d.getUTCDate()}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>{latest ? latest.name : "Results"}</CardTitle>
            <Link href={`${base}/results${query}`} className="flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-200">
              All results <ArrowRight className="h-4 w-4" />
            </Link>
          </CardHeader>
          {!latest ? (
            <p className="text-sm text-slate-500">Results will appear here once published.</p>
          ) : (
            <ul className="space-y-2">
              {latest.rows.slice(0, 6).map((r) => (
                <li key={r.subject} className="flex items-center justify-between text-sm">
                  <span>{r.subject}</span>
                  <span className="tabular text-slate-500">
                    {r.obtained}/{r.total} <span className="ml-2 font-display font-bold text-brand-600 dark:text-brand-200">{r.grade}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
            <Megaphone className="h-5 w-5 text-gold-500" /> Notices
          </h2>
          <Link href={`${base}/notices`} className="text-sm font-semibold text-brand-600 hover:underline dark:text-brand-200">
            View all
          </Link>
        </div>
        {notices.length === 0 ? (
          <p className="text-sm text-slate-500">No announcements right now.</p>
        ) : (
          <div className="space-y-3">
            {notices.map((n) => (
              <NoticeCard key={n.id} notice={n} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
