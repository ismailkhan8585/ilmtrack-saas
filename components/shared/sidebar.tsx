"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { UserRole } from "@prisma/client";
import {
  Award,
  BadgePercent,
  Banknote,
  BarChart3,
  BookOpen,
  BookUp,
  Boxes,
  Building2,
  Bus,
  CalendarCheck,
  CalendarDays,
  CalendarRange,
  ChevronLeft,
  ClipboardList,
  Clock,
  DoorOpen,
  GraduationCap,
  HandCoins,
  IdCard,
  Inbox,
  LayoutDashboard,
  Layers,
  Library,
  MapPin,
  LineChart,
  Megaphone,
  Notebook,
  PiggyBank,
  Plane,
  Receipt,
  Route,
  Scale,
  Scroll,
  Settings,
  Shield,
  TrendingUp,
  TriangleAlert,
  UserCheck,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/shared/logo";
import { VENDOR } from "@/lib/vendor";
import { LifeBuoy } from "lucide-react";

type NavItem = { href: string; label: string; icon: LucideIcon; ownerOnly?: boolean };
type NavGroup = { section: string; items: NavItem[] };

const adminNav: NavGroup[] = [
  {
    section: "Overview",
    items: [
      { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/admin/branches", label: "Branches", icon: Building2, ownerOnly: true },
    ],
  },
  {
    section: "Admissions & Students",
    items: [
      { href: "/admin/admissions", label: "Admission Enquiries", icon: Inbox },
      { href: "/admin/students", label: "Students", icon: Users },
      { href: "/admin/promotions", label: "Promotion", icon: TrendingUp },
      { href: "/admin/discipline", label: "Discipline & Merits", icon: Shield },
      { href: "/admin/certificates", label: "Certificates", icon: Scroll },
    ],
  },
  {
    section: "Academics",
    items: [
      { href: "/admin/attendance", label: "Attendance", icon: CalendarCheck },
      { href: "/admin/classes", label: "Classes & Sections", icon: Layers },
      { href: "/admin/subjects", label: "Subjects", icon: BookOpen },
      { href: "/admin/timetable", label: "Timetable", icon: Clock },
      { href: "/admin/homework", label: "Homework & Diary", icon: Notebook },
      { href: "/admin/exams", label: "Exams", icon: ClipboardList },
      { href: "/admin/results", label: "Results", icon: Award },
      { href: "/admin/sessions", label: "Academic Sessions", icon: CalendarRange, ownerOnly: true },
    ],
  },
  {
    section: "Staff & HR",
    items: [
      { href: "/admin/teachers", label: "Teachers", icon: GraduationCap },
      { href: "/admin/staff", label: "All Staff", icon: IdCard },
      { href: "/admin/staff/attendance", label: "Staff Attendance", icon: UserCheck },
      { href: "/admin/leaves", label: "Leave Requests", icon: Plane },
      { href: "/admin/payroll", label: "Payroll", icon: Banknote },
    ],
  },
  {
    section: "Fees & Accounts",
    items: [
      { href: "/admin/fees/collect", label: "Collect Fee", icon: HandCoins },
      { href: "/admin/fees/structure", label: "Fee Structure", icon: Receipt },
      { href: "/admin/fees/concessions", label: "Concessions", icon: BadgePercent },
      { href: "/admin/fees/ledger", label: "Fee Ledger", icon: Wallet },
      { href: "/admin/fees/defaulters", label: "Defaulters", icon: TriangleAlert },
      { href: "/admin/accounts/expenses", label: "Expenses", icon: Receipt },
      { href: "/admin/accounts/income", label: "Other Income", icon: PiggyBank },
    ],
  },
  {
    section: "Campus",
    items: [
      { href: "/admin/notices", label: "Notice Board", icon: Megaphone },
      { href: "/admin/events", label: "Events & Holidays", icon: CalendarDays },
      { href: "/admin/library/books", label: "Library Books", icon: Library },
      { href: "/admin/library/issues", label: "Library Issues", icon: BookUp },
      { href: "/admin/transport/routes", label: "Transport Routes", icon: Route },
      { href: "/admin/transport/vehicles", label: "Vehicles", icon: Bus },
      { href: "/admin/visitors", label: "Visitor Register", icon: DoorOpen },
      { href: "/admin/inventory", label: "Inventory", icon: Boxes },
    ],
  },
  {
    section: "Reports",
    items: [
      { href: "/admin/reports/finance", label: "Profit & Loss", icon: Scale },
      { href: "/admin/reports/fee-report", label: "Fee Reports", icon: BarChart3 },
      { href: "/admin/reports/attendance-report", label: "Attendance Reports", icon: LineChart },
      { href: "/admin/settings", label: "Settings", icon: Settings },
    ],
  },
];

const teacherNav: NavGroup[] = [
  {
    section: "Teaching",
    items: [
      { href: "/teacher/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/teacher/attendance", label: "Attendance", icon: CalendarCheck },
      { href: "/teacher/homework", label: "Homework & Diary", icon: Notebook },
      { href: "/teacher/results", label: "Enter Results", icon: Award },
      { href: "/teacher/timetable", label: "My Timetable", icon: Clock },
    ],
  },
  {
    section: "School",
    items: [
      { href: "/teacher/calendar", label: "Calendar", icon: CalendarDays },
      { href: "/teacher/leave", label: "Apply for Leave", icon: Plane },
      { href: "/teacher/notices", label: "Notices", icon: Megaphone },
    ],
  },
];

const parentNav: NavGroup[] = [
  {
    section: "My Children",
    items: [
      { href: "/parent/dashboard", label: "Overview", icon: LayoutDashboard },
      { href: "/parent/attendance", label: "Attendance", icon: CalendarCheck },
      { href: "/parent/homework", label: "Homework", icon: Notebook },
      { href: "/parent/results", label: "Results", icon: Award },
      { href: "/parent/fees", label: "Fees", icon: Wallet },
    ],
  },
  {
    section: "School",
    items: [
      { href: "/parent/calendar", label: "Calendar", icon: CalendarDays },
      { href: "/parent/leave", label: "Apply for Leave", icon: Plane },
      { href: "/parent/notices", label: "Notices", icon: Megaphone },
    ],
  },
];

const studentNav: NavGroup[] = [
  {
    section: "My School",
    items: [
      { href: "/student/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/student/homework", label: "Homework", icon: Notebook },
      { href: "/student/attendance", label: "Attendance", icon: CalendarCheck },
      { href: "/student/results", label: "My Results", icon: Award },
      { href: "/student/fees", label: "Fees", icon: Wallet },
      { href: "/student/timetable", label: "Timetable", icon: Clock },
      { href: "/student/calendar", label: "Calendar", icon: CalendarDays },
      { href: "/student/notices", label: "Notices", icon: Megaphone },
    ],
  },
];

function getNav(role: UserRole, isOwner: boolean): NavGroup[] {
  switch (role) {
    case "OWNER":
    case "BRANCH_ADMIN":
      return adminNav
        .map((g) => ({ ...g, items: g.items.filter((i) => !i.ownerOnly || isOwner) }))
        .filter((g) => g.items.length > 0);
    case "TEACHER":
      return teacherNav;
    case "PARENT":
      return parentNav;
    case "STUDENT":
      return studentNav;
    default:
      return [];
  }
}

export function Sidebar({
  role,
  schoolName,
  branchLabel,
  collapsed,
  onToggle,
  mobileOpen,
  onMobileClose,
}: {
  role: UserRole;
  schoolName: string;
  branchLabel?: string | null;
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}) {
  const pathname = usePathname();
  const nav = getNav(role, role === "OWNER");
  const home = nav[0]?.items[0]?.href ?? "/";
  // The most specific link wins (e.g. /admin/staff/attendance over /admin/staff).
  const activeHref = nav
    .flatMap((g) => g.items.map((i) => i.href))
    .filter((href) => pathname === href || pathname.startsWith(href + "/"))
    .sort((a, b) => b.length - a.length)[0];

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={onMobileClose}
          aria-hidden
        />
      )}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 transition-[transform,visibility] duration-300 lg:visible lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:translate-x-0",
          mobileOpen ? "visible translate-x-0" : "invisible -translate-x-full"
        )}
      >
        <aside
          className={cn(
            "sidebar-surface flex h-full flex-col text-white transition-[width] duration-300",
            collapsed ? "lg:w-[76px]" : "lg:w-[264px]",
            "w-[280px]"
          )}
        >
          <div className="flex h-16 items-center justify-between gap-2 border-b border-white/[0.06] px-4">
            <Logo
              light
              href={home}
              name={schoolName}
              subtitle="School portal"
              showText={!collapsed || !!mobileOpen}
            />
            <button
              type="button"
              onClick={onMobileClose}
              className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white lg:hidden"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="scrollbar-thin flex-1 overflow-y-auto px-3 py-5" aria-label="Main">
            {nav.map((group) => (
              <div key={group.section} className="mb-5">
                {(!collapsed || mobileOpen) && (
                  <p className="mb-1.5 px-3 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/35">
                    {group.section}
                  </p>
                )}
                <ul className="space-y-0.5">
                  {group.items.map((item) => {
                    const active = item.href === activeHref;
                    const Icon = item.icon;
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={onMobileClose}
                          title={collapsed ? item.label : undefined}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] lg:py-2 font-medium transition-all duration-150",
                            active
                              ? "bg-white/[0.09] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]"
                              : "text-white/65 hover:bg-white/[0.05] hover:text-white",
                            collapsed && !mobileOpen && "justify-center px-0"
                          )}
                        >
                          {active && (
                            <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-gold-400" />
                          )}
                          <Icon
                            className={cn(
                              "h-[18px] w-[18px] shrink-0 transition-colors",
                              active ? "text-gold-400" : "text-white/55 group-hover:text-white/90"
                            )}
                          />
                          {(!collapsed || mobileOpen) && <span className="truncate">{item.label}</span>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>

          <div className="border-t border-white/[0.06] p-3">
            {(!collapsed || mobileOpen) && branchLabel && (
              <div className="mb-2 flex items-center gap-2.5 rounded-xl bg-white/[0.05] px-3 py-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-gold-400" />
                <div className="min-w-0">
                  <p className="text-[10.5px] uppercase tracking-wider text-white/40">Campus</p>
                  <p className="truncate text-sm font-medium text-white/90">{branchLabel}</p>
                </div>
              </div>
            )}
            {/* Software support, for the school's office (not parents or students). */}
            {(!collapsed || mobileOpen) && (role === "OWNER" || role === "BRANCH_ADMIN") && (
              <a
                href={VENDOR.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mb-2 flex items-center gap-2.5 rounded-xl px-3 py-2 text-white/60 transition hover:bg-white/[0.06] hover:text-white"
              >
                <LifeBuoy className="h-4 w-4 shrink-0 text-gold-400" />
                <span className="min-w-0">
                  <span className="block text-[10.5px] uppercase tracking-wider text-white/40">{VENDOR.brand} support</span>
                  <span className="block truncate text-xs font-medium">{VENDOR.phoneDisplay}</span>
                </span>
              </a>
            )}
            <button
              type="button"
              onClick={onToggle}
              className="hidden w-full items-center justify-center gap-2 rounded-xl p-2 text-xs font-medium text-white/50 transition hover:bg-white/[0.06] hover:text-white lg:flex"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              <ChevronLeft className={cn("h-4 w-4 transition-transform", collapsed && "rotate-180")} />
              {!collapsed && "Collapse"}
            </button>
          </div>
        </aside>
      </div>
    </>
  );
}
