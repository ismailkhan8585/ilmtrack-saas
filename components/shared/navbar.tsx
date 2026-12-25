"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import type { UserRole } from "@prisma/client";
import { ChevronDown, Globe, LogOut, Menu, Settings } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { BranchSwitcher, type SwitcherBranch } from "@/components/shared/branch-switcher";
import { GlobalSearch } from "@/components/shared/global-search";
import { NoticeBell } from "@/components/shared/notice-bell";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { isAdminRole, roleLabels, rolePortalPrefix } from "@/lib/routes";

export type BranchContext = {
  branches: SwitcherBranch[];
  activeBranchId: string | null;
  canSwitch: boolean;
};

export function Navbar({
  role,
  user,
  schoolName,
  branchContext,
  onMenuClick,
}: {
  role: UserRole;
  schoolName: string;
  user: { name: string; email: string; photo?: string | null };
  branchContext?: BranchContext;
  onMenuClick?: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const isAdmin = isAdminRole(role);
  const portal = rolePortalPrefix[role];

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    }
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b sm:h-16 sm:gap-3 border-slate-200/80 bg-white/90 px-3 backdrop-blur-xl sm:px-4 lg:bg-white/80 lg:px-6 dark:border-slate-800 dark:bg-slate-950/70">
      <button
        type="button"
        className="rounded-xl p-2 text-slate-700 hover:bg-slate-100 lg:hidden dark:text-slate-200 dark:hover:bg-slate-800"
        onClick={onMenuClick}
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {branchContext && (
        <BranchSwitcher
          branches={branchContext.branches}
          activeBranchId={branchContext.activeBranchId}
          canSwitch={branchContext.canSwitch}
          className="min-w-0 max-w-[220px]"
        />
      )}

      {/* Portals without a campus switcher show the school's name on phones. */}
      {!branchContext && (
        <p className="min-w-0 truncate font-display text-[15px] font-semibold text-slate-900 lg:hidden dark:text-white">{schoolName}</p>
      )}

      {isAdmin && (
        <div className="hidden flex-1 justify-center md:flex">
          <GlobalSearch showBranch={branchContext?.canSwitch && !branchContext.activeBranchId} />
        </div>
      )}

      <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1">
        <NoticeBell viewAllHref={`${portal}/notices`} />
        <ThemeToggle />

        <div ref={menuRef} className="relative ml-1">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="flex items-center gap-2 rounded-xl p-1 transition sm:pr-2 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
          >
            <Avatar className="h-8 w-8 ring-2 ring-white dark:ring-slate-900">
              <AvatarImage src={user.photo ?? undefined} alt={user.name} />
              <AvatarFallback name={user.name} className="text-xs" />
            </Avatar>
            <span className="hidden text-left leading-tight sm:block">
              <span className="block max-w-[140px] truncate text-sm font-semibold text-slate-900 dark:text-white">
                {user.name}
              </span>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">{roleLabels[role]}</span>
            </span>
            <ChevronDown className="hidden h-4 w-4 text-slate-400 sm:block" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-12 z-50 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white py-1.5 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <div className="border-b border-slate-100 px-4 pb-3 pt-2 dark:border-slate-800">
                <p className="truncate font-semibold">{user.name}</p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
              </div>
              {isAdmin && (
                <MenuLink href="/admin/settings" icon={<Settings className="h-4 w-4" />} onClick={() => setMenuOpen(false)}>
                  Settings
                </MenuLink>
              )}
              <MenuLink href="/" icon={<Globe className="h-4 w-4" />} onClick={() => setMenuOpen(false)}>
                School website
              </MenuLink>
              <button
                type="button"
                role="menuitem"
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm lg:py-2 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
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

function MenuLink({
  href,
  icon,
  children,
  onClick,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      onClick={onClick}
      className="flex items-center gap-2.5 px-4 py-2.5 text-sm lg:py-2 text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
    >
      {icon}
      {children}
    </Link>
  );
}
