"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  Wallet,
  CalendarCheck,
  FileText,
  Clock,
  Megaphone,
  BarChart3,
  Settings,
  ChevronLeft,
  School,
  Building2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/shared/logo";
import { UserRole } from "@prisma/client";

type NavItem = { href: string; label: string; icon: React.ElementType };

const schoolAdminNav: { section: string; items: NavItem[] }[] = [
  {
    section: "Main",
    items: [{ href: "/school-admin/dashboard", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    section: "Academic",
    items: [
      { href: "/school-admin/students", label: "Students", icon: Users },
      { href: "/school-admin/teachers", label: "Teachers", icon: GraduationCap },
      { href: "/school-admin/classes", label: "Classes", icon: BookOpen },
      { href: "/school-admin/subjects", label: "Subjects", icon: BookOpen },
    ],
  },
  {
    section: "Operations",
    items: [
      { href: "/school-admin/fees/collect", label: "Fee Collection", icon: Wallet },
      { href: "/school-admin/fees/structure", label: "Fee Structure", icon: Wallet },
      { href: "/school-admin/fees/ledger", label: "Fee Ledger", icon: Wallet },
      { href: "/school-admin/fees/defaulters", label: "Defaulters", icon: Wallet },
      { href: "/school-admin/attendance", label: "Attendance", icon: CalendarCheck },
      { href: "/school-admin/exams", label: "Exams", icon: FileText },
      { href: "/school-admin/results", label: "Results", icon: FileText },
      { href: "/school-admin/timetable", label: "Timetable", icon: Clock },
      { href: "/school-admin/notices", label: "Notices", icon: Megaphone },
    ],
  },
  {
    section: "Reports",
    items: [
      { href: "/school-admin/reports/fee-report", label: "Fee Reports", icon: BarChart3 },
      { href: "/school-admin/reports/attendance-report", label: "Attendance Reports", icon: BarChart3 },
      { href: "/school-admin/settings", label: "Settings", icon: Settings },
    ],
  },
];

const superAdminNav: { section: string; items: NavItem[] }[] = [
  {
    section: "Platform",
    items: [
      { href: "/super-admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/super-admin/schools", label: "Schools", icon: Building2 },
    ],
  },
];

const teacherNav: { section: string; items: NavItem[] }[] = [
  {
    section: "Teaching",
    items: [
      { href: "/teacher/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/teacher/attendance", label: "Attendance", icon: CalendarCheck },
      { href: "/teacher/results", label: "Results", icon: FileText },
      { href: "/teacher/timetable", label: "Timetable", icon: Clock },
    ],
  },
];

const parentNav: { section: string; items: NavItem[] }[] = [
  {
    section: "My Child",
    items: [
      { href: "/parent/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/parent/fees", label: "Fees", icon: Wallet },
      { href: "/parent/results", label: "Results", icon: FileText },
      { href: "/parent/attendance", label: "Attendance", icon: CalendarCheck },
      { href: "/parent/notices", label: "Notices", icon: Megaphone },
    ],
  },
];

const studentNav: { section: string; items: NavItem[] }[] = [
  {
    section: "Student",
    items: [
      { href: "/student/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/student/results", label: "Results", icon: FileText },
      { href: "/student/timetable", label: "Timetable", icon: Clock },
      { href: "/student/notices", label: "Notices", icon: Megaphone },
    ],
  },
];

function getNavForRole(role: UserRole) {
  switch (role) {
    case UserRole.SUPER_ADMIN:
      return superAdminNav;
    case UserRole.SCHOOL_ADMIN:
      return schoolAdminNav;
    case UserRole.TEACHER:
      return teacherNav;
    case UserRole.PARENT:
      return parentNav;
    case UserRole.STUDENT:
      return studentNav;
    default:
      return schoolAdminNav;
  }
}

export function Sidebar({
  role,
  schoolName = "Demo School",
  plan = "Standard",
  collapsed,
  onToggle,
  mobileOpen,
  onMobileClose,
}: {
  role: UserRole;
  schoolName?: string;
  plan?: string;
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}) {
  const pathname = usePathname();
  const nav = getNavForRole(role);

  const content = (
    <aside
      className={cn(
        "flex h-full flex-col bg-brand-500 text-white transition-all duration-300",
        collapsed ? "w-[72px]" : "w-[260px]"
      )}
    >
      <div className="flex h-16 items-center border-b border-white/10 px-4">
        <Logo light showText={!collapsed} />
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {nav.map((group) => (
          <div key={group.section} className="mb-6">
            {!collapsed && (
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-widest text-gold-500">
                {group.section}
              </p>
            )}
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active = pathname === item.href || pathname.startsWith(item.href + "/");
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onMobileClose}
                      className={cn(
                        "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-150",
                        active
                          ? "border-l-2 border-gold-500 bg-white/10 text-white"
                          : "border-l-2 border-transparent text-white/80 hover:bg-white/5 hover:text-white"
                      )}
                    >
                      <Icon className="h-5 w-5 shrink-0" />
                      {!collapsed && <span>{item.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-white/10 p-4">
        <button
          type="button"
          onClick={onToggle}
          className="mb-3 flex w-full items-center justify-center rounded-lg p-2 hover:bg-white/10"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <ChevronLeft className={cn("h-5 w-5 transition-transform", collapsed && "rotate-180")} />
        </button>
        {!collapsed && (
          <div className="rounded-lg bg-white/5 p-3">
            <div className="flex items-center gap-2">
              <School className="h-4 w-4 text-gold-500" />
              <p className="truncate text-sm font-medium">{schoolName}</p>
            </div>
            <span className="mt-1 inline-block rounded-full bg-gold-500/20 px-2 py-0.5 text-xs text-gold-600">
              {plan}
            </span>
          </div>
        )}
      </div>
    </aside>
  );

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={onMobileClose}
          aria-hidden
        />
      )}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 lg:static lg:z-auto",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {content}
      </div>
    </>
  );
}
