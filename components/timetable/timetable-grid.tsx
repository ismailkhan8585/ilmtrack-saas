"use client";

import { useState } from "react";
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
  const [picked, setPicked] = useState<number | null>(null);
  // Phones show one day at a time, starting with today (or the first school day).
  const day = picked ?? (shownDays.includes(today) ? today : shownDays[0]);

  if (periods.length === 0) {
    return (
      <div className="flex flex-col items-center py-14 text-center">
        <CalendarClock className="h-10 w-10 text-slate-300" />
        <p className="mt-3 text-sm text-slate-500">No periods scheduled yet.</p>
      </div>
    );
  }

  return (
    <>
    <div className="md:hidden">
      <div role="tablist" aria-label="Day" className="grid auto-cols-fr grid-flow-col gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
        {shownDays.map((d) => (
          <button
            key={d}
            type="button"
            role="tab"
            aria-selected={d === day}
            onClick={() => setPicked(d)}
            className={cn(
              "rounded-lg py-2 text-xs font-semibold transition",
              d === day
                ? "bg-brand-500 text-white shadow-sm dark:bg-brand-300 dark:text-brand-950"
                : d === today
                  ? "text-gold-700 dark:text-gold-300"
                  : "text-slate-600 dark:text-slate-300"
            )}
          >
            {DAY_LABELS[d].slice(0, 3)}
          </button>
        ))}
      </div>
      <p className="mb-2 mt-4 text-sm font-semibold text-slate-900 dark:text-white">
        {DAY_LABELS[day]}
        {day === today && <span className="ml-2 text-xs font-medium text-gold-700 dark:text-gold-300">Today</span>}
      </p>
      <ol className="space-y-2">
        {periods.map((period) => {
          const slot = slots.find((s) => s.day === day && s.period === period);
          return (
            <li key={period} className="flex items-stretch gap-3">
              <span className="flex w-7 shrink-0 items-center font-display text-sm font-bold text-slate-400">P{period}</span>
              {slot ? (
                <div className={cn("flex min-w-0 flex-1 items-center gap-3 rounded-xl border px-3 py-2.5 text-xs", tintFor(slot.subject.name))}>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold leading-tight">{slot.subject.name}</p>
                    <p className="mt-1 truncate opacity-80">
                      {[showClass ? slot.class?.name : null, slot.teacher?.user.name].filter(Boolean).join(" · ") || "No teacher assigned"}
                    </p>
                  </div>
                  <p className="tabular shrink-0 font-medium">
                    {slot.startTime}–{slot.endTime}
                  </p>
                  {onDelete && (
                    <button type="button" onClick={() => onDelete(slot.id)} aria-label={`Remove ${slot.subject.name}`} className="-mr-1 shrink-0 rounded-lg p-2">
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ) : onAdd ? (
                <button
                  type="button"
                  onClick={() => onAdd(day, period)}
                  aria-label={`Add period ${period} on ${DAY_LABELS[day]}`}
                  className="flex h-12 flex-1 items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 text-xs font-medium text-slate-500 dark:border-slate-700"
                >
                  <Plus className="h-4 w-4" /> Add period
                </button>
              ) : (
                <div className="flex h-12 flex-1 items-center rounded-xl bg-slate-50 px-3 text-xs text-slate-400 dark:bg-slate-800/30">Free</div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
    <div className="scrollbar-thin hidden overflow-x-auto md:block">
      <table className="w-full table-fixed border-separate border-spacing-1 text-sm xl:min-w-[720px] xl:table-auto xl:border-spacing-1.5">
        <thead>
          <tr>
            <th className="w-9 px-1 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-400 xl:w-16 xl:px-2">
              <span className="max-xl:sr-only">Period</span>
            </th>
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
              <td className="px-1 align-middle xl:px-2 font-display text-sm font-bold text-slate-400">P{period}</td>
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
                    <div className={cn("group relative h-full min-h-20 rounded-xl border p-2 text-xs break-words xl:p-2.5", tintFor(slot.subject.name))}>
                      <p className="text-xs font-semibold leading-tight xl:pr-4 xl:text-sm">{slot.subject.name}</p>
                      <p className="tabular mt-0.5 opacity-75">
                        {slot.startTime}–{slot.endTime}
                      </p>
                      {showClass && slot.class && <p className="mt-1 font-medium">{slot.class.name}</p>}
                      {slot.teacher?.user.name && <p className={cn("mt-1 truncate opacity-80", onDelete && "max-xl:pr-4")}>{slot.teacher.user.name}</p>}
                      {onDelete && (
                        <button
                          type="button"
                          onClick={() => onDelete(slot.id)}
                          aria-label={`Remove ${slot.subject.name}`}
                          className="absolute right-1 rounded-md max-xl:bottom-1 xl:right-1.5 xl:top-1.5 p-0.5 opacity-0 transition [@media(hover:none)]:opacity-100 hover:bg-black/10 group-hover:opacity-100 focus:opacity-100"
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
    </>
  );
}
