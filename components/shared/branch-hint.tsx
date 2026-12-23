import { Layers } from "lucide-react";
import { cn } from "@/lib/utils";

/** Compact note for the owner's "All branches" view where a create form would be. */
export function BranchHint({ what, className }: { what: string; className?: string }) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-2xl border border-dashed border-gold-400/60 bg-gold-50/60 p-4 text-sm dark:border-gold-500/30 dark:bg-gold-500/5",
        className
      )}
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-gold-300 to-gold-500 text-brand-900">
        <Layers className="h-4 w-4" />
      </span>
      <div>
        <p className="font-semibold text-slate-900 dark:text-white">Viewing all branches</p>
        <p className="mt-0.5 text-slate-600 dark:text-slate-300">
          Pick a campus from the switcher in the top bar to {what}.
        </p>
      </div>
    </div>
  );
}
