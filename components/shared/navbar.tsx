"use client";

import { useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import {
  Bell,
  HelpCircle,
  Search,
  Menu,
  LogOut,
  User,
  Settings,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";

export function Navbar({
  breadcrumbs = [],
  user,
  onMenuClick,
}: {
  breadcrumbs?: { label: string; href?: string }[];
  user: { name: string; email: string; photo?: string | null };
  onMenuClick?: () => void;
}) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const notifications = [
    { id: "1", title: "Fee collected", time: "2 min ago", group: "Today" },
    { id: "2", title: "New student enrolled", time: "1 hour ago", group: "Today" },
    { id: "3", title: "Attendance marked", time: "Yesterday", group: "Yesterday" },
  ];

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-surface-border bg-white/95 px-4 text-gray-900 shadow-sm backdrop-blur lg:px-6 dark:border-slate-800 dark:bg-slate-900/95 dark:text-white">
      <button
        type="button"
        className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 hover:text-gray-950 lg:hidden dark:text-gray-200 dark:hover:bg-slate-800"
        onClick={onMenuClick}
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      <nav className="hidden items-center gap-1 text-sm md:flex">
        {breadcrumbs.map((crumb, i) => (
          <span key={crumb.label} className="flex items-center gap-1">
            {i > 0 && <span className="text-gray-500 dark:text-gray-400">/</span>}
            {crumb.href ? (
              <Link href={crumb.href} className="text-gray-600 hover:text-brand-700 dark:text-gray-300 dark:hover:text-white">
                {crumb.label}
              </Link>
            ) : (
              <span className="font-medium text-gray-900 dark:text-white">{crumb.label}</span>
            )}
          </span>
        ))}
      </nav>

      <div className="mx-auto hidden max-w-md flex-1 md:block">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-600" />
          <Input
            placeholder="Search students, fees, reports... (⌘K)"
            className="rounded-full border border-gray-200 bg-gray-100 pl-10 text-gray-950 placeholder:text-gray-600 focus:ring-brand-500"
          />
        </div>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          className="relative rounded-full p-2 hover:bg-gray-100 dark:hover:bg-slate-800"
          onClick={() => setShowNotifications(!showNotifications)}
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5 text-gray-700 dark:text-gray-200" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
        </button>

        {showNotifications && (
          <div className="absolute right-4 top-16 z-50 max-h-[400px] w-80 overflow-y-auto rounded-2xl border border-gray-200 bg-white text-gray-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-white">
            <div className="border-b border-gray-200 p-4 font-semibold dark:border-slate-700">Notifications</div>
            {["Today", "Yesterday"].map((group) => (
              <div key={group}>
                <p className="px-4 py-2 text-xs font-semibold uppercase text-gray-600 dark:text-gray-300">{group}</p>
                {notifications
                  .filter((n) => n.group === group)
                  .map((n) => (
                    <div key={n.id} className="border-b border-gray-100 px-4 py-3 last:border-0 hover:bg-gray-50 dark:border-slate-800 dark:hover:bg-slate-800">
                      <p className="text-sm font-medium">{n.title}</p>
                      <p className="text-xs text-gray-600 dark:text-gray-300">{n.time}</p>
                    </div>
                  ))}
              </div>
            ))}
          </div>
        )}

        <button type="button" className="rounded-full p-2 hover:bg-gray-100 dark:hover:bg-slate-800" aria-label="Help">
          <HelpCircle className="h-5 w-5 text-gray-700 dark:text-gray-200" />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 rounded-full p-1 hover:bg-gray-100 dark:hover:bg-slate-800"
          >
            <Avatar className="h-9 w-9">
              <AvatarImage src={user.photo ?? undefined} alt={user.name} />
              <AvatarFallback name={user.name} />
            </Avatar>
          </button>
          {showUserMenu && (
            <div className="absolute right-0 top-12 z-50 w-56 rounded-xl border border-gray-200 bg-white py-2 text-gray-900 shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-white">
              <div className="border-b border-gray-200 px-4 py-3 dark:border-slate-700">
                <p className="font-medium">{user.name}</p>
                <p className="text-xs text-gray-600 dark:text-gray-300">{user.email}</p>
              </div>
              <button type="button" className="flex w-full items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-slate-800">
                <User className="h-4 w-4" /> Profile
              </button>
              <button type="button" className="flex w-full items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-slate-800">
                <Settings className="h-4 w-4" /> Settings
              </button>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
