import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Brand mark. `name` defaults to the product name; pass the school's name to
 * brand the portal for the institution.
 */
export function Logo({
  className,
  showText = true,
  light = false,
  name = "IlmTrack",
  subtitle,
  href = "/",
}: {
  className?: string;
  showText?: boolean;
  light?: boolean;
  name?: string;
  subtitle?: string;
  href?: string;
}) {
  return (
    <Link href={href} className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-gold-300 via-gold-400 to-gold-600 shadow-sm shadow-gold-600/30">
        <GraduationCap className="h-5 w-5 text-brand-900" strokeWidth={2.25} />
      </span>
      {showText && (
        <span className="min-w-0 leading-tight">
          <span
            className={cn(
              "block truncate font-display text-[17px] font-bold tracking-tight",
              light ? "text-white" : "text-brand-600 dark:text-white"
            )}
          >
            {name}
          </span>
          {subtitle && (
            <span
              className={cn(
                "block truncate text-[11px] font-medium",
                light ? "text-white/60" : "text-slate-500 dark:text-slate-400"
              )}
            >
              {subtitle}
            </span>
          )}
        </span>
      )}
    </Link>
  );
}
