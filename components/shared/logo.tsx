import { GraduationCap, BookOpen } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  showText = true,
  light = false,
}: {
  className?: string;
  showText?: boolean;
  light?: boolean;
}) {
  return (
    <Link href="/" className={cn("flex items-center gap-2", className)}>
      <div className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-gold-500">
        <BookOpen className="h-4 w-4 text-brand-900" />
        <GraduationCap className="absolute -right-0.5 -top-0.5 h-3.5 w-3.5 text-brand-500" />
      </div>
      {showText && (
        <span
          className={cn(
            "font-display text-xl font-bold tracking-tight",
            light ? "text-white" : "text-brand-500"
          )}
        >
          IlmTrack
        </span>
      )}
    </Link>
  );
}
