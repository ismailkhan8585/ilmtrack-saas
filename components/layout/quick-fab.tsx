"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, HandCoins, Megaphone, Plus, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";

const actions = [
  { href: "/admin/students/new", label: "New admission", icon: UserPlus },
  { href: "/admin/fees/collect", label: "Collect fee", icon: HandCoins },
  { href: "/admin/attendance", label: "Mark attendance", icon: CalendarCheck },
  { href: "/admin/notices", label: "Post notice", icon: Megaphone },
];

/** Laptop shortcut button. Phones and tablets use the bottom tab bar instead. */
export function QuickFab() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // These screens have their own save bar in the same corner.
  if (pathname === "/admin/attendance" || /^\/admin\/students\/(new|[^/]+\/edit)$/.test(pathname)) return null;

  return (
    <div className="fixed bottom-6 right-6 z-40 hidden flex-col items-end lg:flex gap-2.5">
      {open &&
        actions.map((action, i) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.href}
              href={action.href}
              className="flex animate-fade-up items-center gap-2.5 rounded-full border border-slate-200 bg-white py-2 pl-4 pr-2 text-sm font-medium text-slate-800 shadow-lg transition hover:shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              style={{ animationDelay: `${i * 40}ms` }}
              onClick={() => setOpen(false)}
            >
              {action.label}
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-slate-800 dark:text-brand-200">
                <Icon className="h-4 w-4" />
              </span>
            </Link>
          );
        })}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-400 to-gold-500 text-brand-900 shadow-lg shadow-gold-600/30 transition-transform hover:scale-105 active:scale-95"
        aria-label={open ? "Close quick actions" : "Quick actions"}
        aria-expanded={open}
      >
        <Plus className={cn("h-6 w-6 transition-transform", open && "rotate-45")} />
      </button>
    </div>
  );
}
