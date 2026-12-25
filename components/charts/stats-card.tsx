import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

const tones = {
  brand: "bg-brand-50 text-brand-600 ring-brand-500/10 dark:bg-brand-400/10 dark:text-brand-200",
  gold: "bg-gold-50 text-gold-700 ring-gold-500/20 dark:bg-gold-500/10 dark:text-gold-300",
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-500/15 dark:bg-emerald-500/10 dark:text-emerald-300",
  rose: "bg-rose-50 text-rose-700 ring-rose-500/15 dark:bg-rose-500/10 dark:text-rose-300",
  violet: "bg-violet-50 text-violet-700 ring-violet-500/15 dark:bg-violet-500/10 dark:text-violet-300",
  sky: "bg-sky-50 text-sky-700 ring-sky-500/15 dark:bg-sky-500/10 dark:text-sky-300",
} as const;

export type StatTone = keyof typeof tones;

/**
 * KPI tile: label, headline value, and an optional hint line. `trendUp`
 * adds a direction arrow to the hint (good = up, bad = down).
 */
export function StatsCard({
  title,
  value,
  hint,
  trendUp,
  icon: Icon,
  tone = "brand",
  className,
}: {
  title: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  trendUp?: boolean;
  icon: LucideIcon;
  tone?: StatTone;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover dark:border-slate-800 dark:bg-slate-900/80",
        className
      )}
    >
      <div className="flex flex-1 items-start justify-between gap-4 sm:flex-none">
        <div className="min-w-0 max-sm:flex max-sm:h-full max-sm:w-full max-sm:flex-col">
          <p className="text-[13px] font-medium leading-snug text-slate-500 max-sm:pr-8 sm:text-sm dark:text-slate-400">{title}</p>
          <p className="tabular mt-auto pt-2 font-display text-lg sm:truncate sm:mt-2 sm:pt-0 sm:text-[28px] font-bold leading-none text-slate-900 dark:text-white">
            {value}
          </p>
        </div>
        <div className={cn("rounded-xl p-1.5 ring-1 max-sm:absolute max-sm:right-3 max-sm:top-3 sm:p-2.5 ring-inset", tones[tone])}>
          <Icon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden />
        </div>
      </div>
      {hint && (
        <p
          className={cn(
            "mt-2 flex items-center gap-1 text-[11px] font-medium leading-snug sm:mt-3 sm:text-xs",
            trendUp === undefined
              ? "text-slate-500 dark:text-slate-400"
              : trendUp
                ? "text-emerald-700 dark:text-emerald-400"
                : "text-rose-700 dark:text-rose-400"
          )}
        >
          {trendUp !== undefined &&
            (trendUp ? (
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            ) : (
              <ArrowDownRight className="h-3.5 w-3.5" aria-hidden />
            ))}
          {hint}
        </p>
      )}
    </div>
  );
}
