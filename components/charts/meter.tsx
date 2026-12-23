import { cn } from "@/lib/utils";

/**
 * A single ratio against 100%, on a same-hue track. The figure is always
 * printed beside the bar.
 */
export function Meter({
  value,
  label,
  className,
  tone = "brand",
}: {
  /** 0–100, or null when there is no data yet. */
  value: number | null;
  label?: string;
  className?: string;
  tone?: "brand" | "good";
}) {
  const pct = value === null ? 0 : Math.max(0, Math.min(100, value));
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div
        className={cn(
          "h-2 flex-1 overflow-hidden rounded-full",
          tone === "good" ? "bg-emerald-100 dark:bg-emerald-500/15" : "bg-brand-100 dark:bg-slate-800"
        )}
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value ?? undefined}
        aria-label={label}
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-700",
            tone === "good" ? "bg-emerald-600 dark:bg-emerald-400" : "bg-[var(--chart-series-1)]"
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="tabular w-10 text-right text-sm font-semibold text-slate-900 dark:text-white">
        {value === null ? "—" : `${Math.round(value)}%`}
      </span>
    </div>
  );
}
