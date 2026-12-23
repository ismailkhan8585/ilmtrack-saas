import { cn } from "@/lib/utils";

export type AttendanceCounts = {
  present: number;
  late: number;
  absent: number;
  leave: number;
  /** Active students with no mark yet today. */
  unmarked: number;
};

const SEGMENTS = [
  { key: "present", label: "Present", color: "var(--status-good)" },
  { key: "late", label: "Late", color: "var(--status-warning)" },
  { key: "absent", label: "Absent", color: "var(--status-critical)" },
  { key: "leave", label: "On leave", color: "var(--status-neutral)" },
  { key: "unmarked", label: "Not marked", color: "#cbd5e1" },
] as const;

/**
 * One whole split into a few states, read at a glance: a segmented bar with
 * a labelled legend (counts + share), so state is never carried by colour alone.
 */
export function AttendanceBreakdown({ counts, className }: { counts: AttendanceCounts; className?: string }) {
  const total = SEGMENTS.reduce((s, seg) => s + counts[seg.key], 0);
  const marked = total - counts.unmarked;
  const rate = marked > 0 ? Math.round(((counts.present + counts.late) / marked) * 100) : null;

  return (
    <div className={className}>
      <div className="flex items-end justify-between">
        <div>
          <p className="tabular font-display text-4xl font-bold text-slate-900 dark:text-white">
            {rate === null ? "—" : `${rate}%`}
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {rate === null ? "No attendance marked yet today" : `present of ${marked} marked`}
          </p>
        </div>
        <p className="text-right text-xs text-slate-500 dark:text-slate-400">
          <span className="tabular font-semibold text-slate-700 dark:text-slate-200">{total}</span> active students
        </p>
      </div>

      <div
        className="mt-5 flex h-3 w-full gap-[2px] overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
        role="img"
        aria-label={SEGMENTS.map((s) => `${s.label} ${counts[s.key]}`).join(", ")}
      >
        {total > 0 &&
          SEGMENTS.filter((s) => counts[s.key] > 0).map((s) => (
            <div
              key={s.key}
              title={`${s.label}: ${counts[s.key]}`}
              className="h-full first:rounded-l-full last:rounded-r-full"
              style={{ width: `${(counts[s.key] / total) * 100}%`, background: s.color }}
            />
          ))}
      </div>

      <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3">
        {SEGMENTS.map((s) => (
          <li key={s.key} className="flex items-center gap-2 text-sm">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: s.color }} />
            <span className="text-slate-600 dark:text-slate-300">{s.label}</span>
            <span className={cn("tabular ml-auto font-semibold text-slate-900 dark:text-white")}>
              {counts[s.key]}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
