"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Users, Wallet, CalendarCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const actions = [
  { href: "/school-admin/students/new", label: "Add Student", icon: Users },
  { href: "/school-admin/fees/collect", label: "Collect Fee", icon: Wallet },
  { href: "/school-admin/attendance", label: "Attendance", icon: CalendarCheck },
];

export function QuickFab() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
      {open &&
        actions.map((action, i) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.href}
              href={action.href}
              className={cn(
                "flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-gray-900 shadow-lg transition-all hover:bg-gray-50 hover:shadow-xl",
                "animate-in fade-in slide-in-from-bottom-2"
              )}
              style={{ animationDelay: `${i * 50}ms` }}
              onClick={() => setOpen(false)}
            >
              <span className="text-sm font-medium">{action.label}</span>
              <Icon className="h-4 w-4 text-brand-500" />
            </Link>
          );
        })}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-gold-500 text-brand-900 shadow-lg transition-transform hover:scale-105 active:scale-95"
        aria-label="Quick actions"
      >
        <Plus className={cn("h-6 w-6 transition-transform", open && "rotate-45")} />
      </button>
    </div>
  );
}
