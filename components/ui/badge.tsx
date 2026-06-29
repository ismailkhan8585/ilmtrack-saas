import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
  {
    variants: {
      variant: {
        paid: "bg-green-100 text-green-800",
        unpaid: "bg-red-100 text-red-800",
        pending: "bg-yellow-100 text-yellow-800",
        present: "bg-green-100 text-green-800",
        absent: "bg-red-100 text-red-800",
        leave: "bg-blue-100 text-blue-800",
        brand: "bg-brand-100 text-brand-800",
        gold: "bg-amber-100 text-amber-900",
        default: "bg-gray-100 text-gray-800",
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
