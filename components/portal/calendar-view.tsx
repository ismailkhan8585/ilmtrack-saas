import { CalendarDays } from "lucide-react";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import type { PortalEvent } from "@/lib/student-portal";
import { cn, toDateInputValue } from "@/lib/utils";

const TYPE: Record<string, { label: string; className: string }> = {
  HOLIDAY: { label: "Holiday", className: "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300" },
  EVENT: { label: "Event", className: "bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300" },
  EXAM: { label: "Exams", className: "bg-gold-50 text-gold-700 dark:bg-gold-500/10 dark:text-gold-300" },
  MEETING: { label: "Parent meeting", className: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300" },
};

const monthLabel = (d: Date) => d.toLocaleDateString("en-PK", { month: "long", year: "numeric", timeZone: "UTC" });
const dayNum = (d: Date) => d.toLocaleDateString("en-PK", { day: "numeric", timeZone: "UTC" });
const weekday = (d: Date) => d.toLocaleDateString("en-PK", { weekday: "short", timeZone: "UTC" });
const short = (d: Date) => d.toLocaleDateString("en-PK", { day: "numeric", month: "short", timeZone: "UTC" });

/** School calendar grouped by month; past entries are dimmed. */
export function CalendarView({ events, showCampus }: { events: PortalEvent[]; showCampus?: boolean }) {
  if (events.length === 0) {
    return (
      <Card>
        <EmptyState icon={CalendarDays} title="Nothing on the calendar" description="Holidays, functions and parent meetings will appear here." />
      </Card>
    );
  }

  const today = toDateInputValue();
  const months = new Map<string, PortalEvent[]>();
  for (const e of events) {
    const key = monthLabel(e.startDate);
    months.set(key, [...(months.get(key) ?? []), e]);
  }

  return (
    <div className="space-y-8">
      {[...months.entries()].map(([month, list]) => (
        <section key={month}>
          <h2 className="mb-3 font-display text-lg font-semibold">{month}</h2>
          <Card className="divide-y divide-slate-100 p-0 dark:divide-slate-800">
            {list.map((e) => {
              const past = e.endDate.toISOString().slice(0, 10) < today;
              const multi = +e.endDate !== +e.startDate;
              const t = TYPE[e.type] ?? TYPE.EVENT;
              return (
                <div key={e.id} className={cn("flex gap-4 p-4", past && "opacity-55")}>
                  <div className="flex w-14 shrink-0 flex-col items-center rounded-xl bg-slate-50 py-2 dark:bg-slate-800">
                    <span className="text-[11px] font-semibold uppercase text-slate-500">{weekday(e.startDate)}</span>
                    <span className="font-display text-xl font-bold">{dayNum(e.startDate)}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-slate-900 dark:text-white">{e.title}</p>
                      <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold", t.className)}>{t.label}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {multi ? `${short(e.startDate)} – ${short(e.endDate)}` : short(e.startDate)}
                      {showCampus ? ` · ${e.branch?.name ?? "All campuses"}` : ""}
                    </p>
                    {e.description && <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{e.description}</p>}
                  </div>
                </div>
              );
            })}
          </Card>
        </section>
      ))}
    </div>
  );
}
