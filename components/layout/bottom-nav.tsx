"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { UserRole } from "@prisma/client";
import {
  Award,
  CalendarCheck,
  Clock,
  HandCoins,
  LayoutDashboard,
  Menu,
  Notebook,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Tab = { href: string; label: string; icon: LucideIcon };

const ADMIN: Tab[] = [
  { href: "/admin/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/admin/students", label: "Students", icon: Users },
  { href: "/admin/attendance", label: "Attendance", icon: CalendarCheck },
  { href: "/admin/fees/collect", label: "Fees", icon: HandCoins },
];

/** The four screens each role opens most; everything else is under "Menu". */
const TABS: Record<UserRole, Tab[]> = {
  OWNER: ADMIN,
  BRANCH_ADMIN: ADMIN,
  TEACHER: [
    { href: "/teacher/dashboard", label: "Home", icon: LayoutDashboard },
    { href: "/teacher/attendance", label: "Attendance", icon: CalendarCheck },
    { href: "/teacher/homework", label: "Homework", icon: Notebook },
    { href: "/teacher/results", label: "Results", icon: Award },
  ],
  PARENT: [
    { href: "/parent/dashboard", label: "Home", icon: LayoutDashboard },
    { href: "/parent/homework", label: "Homework", icon: Notebook },
    { href: "/parent/results", label: "Results", icon: Award },
    { href: "/parent/fees", label: "Fees", icon: Wallet },
  ],
  STUDENT: [
    { href: "/student/dashboard", label: "Home", icon: LayoutDashboard },
    { href: "/student/homework", label: "Homework", icon: Notebook },
    { href: "/student/timetable", label: "Timetable", icon: Clock },
    { href: "/student/results", label: "Results", icon: Award },
  ],
};

/** App-style tab bar for phones and tablets, where the sidebar is hidden. */
export function BottomNav({ role, onMenuClick }: { role: UserRole; onMenuClick: () => void }) {
  const pathname = usePathname();
  const item = "flex h-full w-full flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors";

  return (
    <nav
      aria-label="Quick navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom,0px)] backdrop-blur-xl lg:hidden dark:border-slate-800 dark:bg-slate-950/95"
    >
      <ul className="mx-auto grid h-16 max-w-xl grid-cols-5">
        {TABS[role].map((t) => {
          const active = pathname === t.href || pathname.startsWith(t.href + "/");
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={cn(item, active ? "text-brand-600 dark:text-gold-300" : "text-slate-500 dark:text-slate-400")}
              >
                <span className={cn("flex h-7 w-12 items-center justify-center rounded-full transition-colors", active && "bg-gold-100 dark:bg-gold-500/15")}>
                  <t.icon className="h-5 w-5" aria-hidden />
                </span>
                {t.label}
              </Link>
            </li>
          );
        })}
        <li>
          <button type="button" onClick={onMenuClick} className={cn(item, "text-slate-500 dark:text-slate-400")}>
            <span className="flex h-7 w-12 items-center justify-center">
              <Menu className="h-5 w-5" aria-hidden />
            </span>
            Menu
          </button>
        </li>
      </ul>
    </nav>
  );
}
