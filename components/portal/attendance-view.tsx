import { CalendarCheck, CalendarX, Clock, Plane } from "lucide-react";
import { StatsCard } from "@/components/charts/stats-card";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { loadAttendance } from "@/lib/student-portal";
import { cn, MONTH_SHORT } from "@/lib/utils";

type Data = Awaited<ReturnType<typeof loadAttendance>>;

const DOT: Record<string, { cls: string; label: string }> = {
  PRESENT: { cls: "bg-emerald-500 text-white", label: "Present" },
  LATE: { cls: "bg-amber-500 text-white", label: "Late" },
  ABSENT: { cls: "bg-red-500 text-white", label: "Absent" },
  LEAVE: { cls: "bg-indigo-500 text-white", label: "Leave" },
};

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

function months() {
  const now = new Date();
  return [2, 1, 0].map((back) => {
    const d = new Date(now.getFullYear(), now.getMonth() - back, 1);
    return { year: d.getFullYear(), month: d.getMonth() };
  });
}

export function AttendanceView({ data }: { data: Data }) {
  const byDate = new Map(data.records.map((r) => [r.date, r.status]));

  return (
    <div className="space-y-6">
      <div className="stat-grid grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard title="Attendance rate" value={data.rate === null ? "—" : `${data.rate}%`} icon={CalendarCheck} tone="emerald" hint="Last 90 days" />
        <StatsCard title="Days present" value={data.counts.present} icon={CalendarCheck} tone="brand" hint={`of ${data.total} school days`} />
        <StatsCard title="Late arrivals" value={data.counts.late} icon={Clock} tone="gold" />
        <StatsCard title="Absences" value={data.counts.absent} icon={CalendarX} tone="rose" hint={`${data.counts.leave} on leave`} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Attendance calendar</CardTitle>
          <CardDescription>Each school day coloured by status. Blank days have no record (weekends, holidays).</CardDescription>
        </CardHeader>
        <div className="grid gap-8 md:grid-cols-3">
          {months().map(({ year, month }) => {
            const first = new Date(year, month, 1);
            const offset = (first.getDay() + 6) % 7;
            const daysInMonth = new Date(year, month + 1, 0).getDate();
            return (
              <div key={`${year}-${month}`}>
                <p className="mb-3 font-display font-semibold">
                  {MONTH_SHORT[month]} {year}
                </p>
                <div className="grid grid-cols-7 gap-1 text-center text-xs">
                  {WEEKDAYS.map((w, i) => (
                    <span key={i} className="pb-1 font-semibold text-slate-400">
                      {w}
                    </span>
                  ))}
                  {Array.from({ length: offset }).map((_, i) => (
                    <span key={`b${i}`} />
                  ))}
                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`;
                    const status = byDate.get(key);
                    return (
                      <span
                        key={key}
                        title={status ? `${key}: ${DOT[status]?.label}` : key}
                        className={cn(
                          "tabular flex aspect-square items-center justify-center rounded-lg font-medium",
                          status ? DOT[status]?.cls : "text-slate-400"
                        )}
                      >
                        {i + 1}
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        <ul className="mt-6 flex flex-wrap gap-4 text-xs text-slate-600 dark:text-slate-300">
          {Object.entries(DOT).map(([k, v]) => (
            <li key={k} className="flex items-center gap-1.5">
              <span className={cn("h-3 w-3 rounded", v.cls)} /> {v.label}
            </li>
          ))}
          <li className="flex items-center gap-1.5">
            <Plane className="h-3 w-3" /> Leave counts as excused
          </li>
        </ul>
      </Card>
    </div>
  );
}
