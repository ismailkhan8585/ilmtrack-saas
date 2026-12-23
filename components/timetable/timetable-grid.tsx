"use client";

import { CalendarClock, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type TimetableSlot = {
  id: string;
  day: number;
  period: number;
  startTime: string;
  endTime: string;
  subject: { name: string };
  teacher?: { user: { name: string } } | null;
  class?: { name: string };
};

const DAY_LABELS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// A small, stable set of tints so the same subject always reads the same colour.
const TINTS = [
  "bg-brand-50 border-brand-200 text-brand-800 dark:bg-brand-500/15 dark:border-brand-400/30 dark:text-brand-100",
  "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-500/10 dark:border-emerald-400/30 dark:text-emerald-200",
  "bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-500/10 dark:border-amber-400/30 dark:text-amber-200",
  "bg-violet-50 border-violet-200 text-violet-800 dark:bg-violet-500/10 dark:border-violet-400/30 dark:text-violet-200",
  "bg-sky-50 border-sky-200 text-sky-800 dark:bg-sky-500/10 dark:border-sky-400/30 dark:text-sky-200",
  "bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-500/10 dark:border-rose-400/30 dark:text-rose-200",
];

function tintFor(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TINTS[h % TINTS.length];
}

export function TimetableGrid({
  slots,
  days,
  onDelete,
  onAdd,
  minPeriods = 0,
  showClass,
}: {
  slots: TimetableSlot[];
  days?: number[];
  onDelete?: (id: string) => void;
  /** Click an empty cell to start a slot there. */
  onAdd?: (day: number, period: number) => void;
  minPeriods?: number;
  showClass?: boolean;
}) {
  const shownDays = days ?? (slots.some((s) => s.day === 5) || onAdd ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 4]);
  const maxPeriod = Math.max(minPeriods, ...slots.map((s) => s.period), 0);
  const periods = Array.from({ length: maxPeriod }, (_, i) => i + 1);
  const today = (new Date().getDay() + 6) % 7;

  if (periods.length === 0) {
    return (
      <div className="flex flex-col items-center py-14 text-center">
        <CalendarClock className="h-10 w-10 text-slate-300" />
        <p className="mt-3 text-sm text-slate-500">No periods scheduled yet.</p>
      </div>
    );
  }

  return (
    <div className="scrollbar-thin overflow-x-auto">
      <table className="w-full min-w-[720px] border-separate border-spacing-1.5 text-sm">
        <thead>
          <tr>
            <th className="w-16 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">Period</th>
            {shownDays.map((d) => (
              <th
                key={d}
                className={cn(
                  "rounded-lg px-2 py-2 text-center text-xs font-semibold uppercase tracking-wide",
                  d === today ? "bg-gold-100 text-gold-700 dark:bg-gold-500/15 dark:text-gold-300" : "text-slate-500"
                )}
              >
                {DAY_LABELS[d].slice(0, 3)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {periods.map((period) => (
            <tr key={period}>
              <td className="px-2 align-middle font-display text-sm font-bold text-slate-400">P{period}</td>
              {shownDays.map((day) => {
                const slot = slots.find((s) => s.day === day && s.period === period);
                if (!slot) {
                  return (
                    <td key={day} className="h-20 align-top">
                      {onAdd ? (
                        <button
                          type="button"
                          onClick={() => onAdd(day, period)}
                          aria-label={`Add period ${period} on ${DAY_LABELS[day]}`}
                          className="flex h-full min-h-20 w-full items-center justify-center rounded-xl border border-dashed border-slate-200 text-slate-300 transition hover:border-brand-300 hover:bg-brand-50/50 hover:text-brand-500 dark:border-slate-700 dark:hover:bg-slate-800"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      ) : (
                        <div className="h-full min-h-20 rounded-xl bg-slate-50/70 dark:bg-slate-800/30" />
                      )}
                    </td>
                  );
                }
                return (
                  <td key={day} className="h-20 align-top">
                    <div className={cn("group relative h-full min-h-20 rounded-xl border p-2.5 text-xs", tintFor(slot.subject.name))}>
                      <p className="pr-4 text-sm font-semibold leading-tight">{slot.subject.name}</p>
                      <p className="tabular mt-0.5 opacity-75">
                        {slot.startTime}–{slot.endTime}
                      </p>
                      {showClass && slot.class && <p className="mt-1 font-medium">{slot.class.name}</p>}
                      {slot.teacher?.user.name && <p className="mt-1 truncate opacity-80">{slot.teacher.user.name}</p>}
                      {onDelete && (
                        <button
                          type="button"
                          onClick={() => onDelete(slot.id)}
                          aria-label={`Remove ${slot.subject.name}`}
                          className="absolute right-1.5 top-1.5 rounded-md p-0.5 opacity-0 transition hover:bg-black/10 group-hover:opacity-100 focus:opacity-100"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
