import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
  {
    variants: {
      variant: {
        paid: "bg-emerald-50 text-emerald-800 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20",
        unpaid: "bg-red-50 text-red-800 ring-red-600/20 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-400/20",
        pending: "bg-amber-50 text-amber-900 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/20",
        present: "bg-emerald-50 text-emerald-800 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20",
        absent: "bg-red-50 text-red-800 ring-red-600/20 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-400/20",
        leave: "bg-indigo-50 text-indigo-800 ring-indigo-600/20 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/20",
        brand: "bg-brand-50 text-brand-700 ring-brand-500/20 dark:bg-brand-400/10 dark:text-brand-200 dark:ring-brand-300/20",
        gold: "bg-gold-50 text-gold-700 ring-gold-500/30 dark:bg-gold-500/10 dark:text-gold-300 dark:ring-gold-400/20",
        default: "bg-slate-100 text-slate-700 ring-slate-500/15 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-600/30",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

/** Maps a fee / attendance / student status to its badge style and label. */
export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const map: Record<string, { variant: BadgeProps["variant"]; label: string }> = {
    PAID: { variant: "paid", label: "Paid" },
    UNPAID: { variant: "unpaid", label: "Unpaid" },
    PARTIAL: { variant: "pending", label: "Partial" },
    PENDING: { variant: "pending", label: "Pending" },
    PRESENT: { variant: "present", label: "Present" },
    ABSENT: { variant: "absent", label: "Absent" },
    LEAVE: { variant: "leave", label: "Leave" },
    LATE: { variant: "pending", label: "Late" },
    ACTIVE: { variant: "present", label: "Active" },
    INACTIVE: { variant: "default", label: "Inactive" },
    GRADUATED: { variant: "brand", label: "Graduated" },
    TRANSFERRED: { variant: "gold", label: "Transferred" },
  };
  const entry = map[status] ?? { variant: "default" as const, label: status };
  return (
    <Badge variant={entry.variant} className={className}>
      {entry.label}
    </Badge>
  );
}
