import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import {
  ArrowRight,
  BookUp,
  Building2,
  CalendarDays,
  IdCard,
  Inbox,
  Plane,
  Receipt,
  GraduationCap,
  HandCoins,
  Megaphone,
  TriangleAlert,
  Users,
  Wallet,
} from "lucide-react";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { StatsCard } from "@/components/charts/stats-card";
import { FeeTrendChart } from "@/components/charts/fee-trend-chart";
import { AttendanceBreakdown } from "@/components/charts/attendance-breakdown";
import { Meter } from "@/components/charts/meter";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DataFetchError } from "@/components/shared/data-fetch-error";
import { EmptyState } from "@/components/shared/empty-state";
import { SwitchBranchButton } from "@/components/shared/switch-branch-button";
import { prisma } from "@/lib/prisma";
import { cn, formatCompactCurrency, formatCurrency, timeGreeting } from "@/lib/utils";
import { requireAdminScope, runSchoolQuery } from "@/lib/server-data";
import { loadDashboard, type DashboardData } from "@/lib/dashboard";

export default async function AdminDashboardPage() {
  const { session, scope } = await requireAdminScope();

  let data: DashboardData | null = null;
  let branchName: string | null = null;
  let error: string | null = null;

  try {
    [data, branchName] = await runSchoolQuery("dashboard", scope.schoolId, async () =>
      Promise.all([
        loadDashboard(scope),
        scope.branchId
          ? prisma.branch.findUnique({ where: { id: scope.branchId }, select: { name: true } }).then((b) => b?.name ?? null)
          : Promise.resolve(null),
      ])
    );
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load dashboard";
  }

  const firstName = session.user.name.split(" ")[0];
  const today = new Intl.DateTimeFormat("en-PK", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Asia/Karachi",
  }).format(new Date());

  return (
    <PageWrapper>
      <PageHeader
        eyebrow={branchName ?? (scope.isOwner ? "All branches · consolidated" : null)}
        title={`${timeGreeting()}, ${firstName}`}
        description={`${today} — here is how ${branchName ?? "your school"} is doing.`}
        action={
          <>
            <Button variant="secondary" asChild>
              <Link href="/admin/attendance">Mark attendance</Link>
            </Button>
            <Button variant="gold" asChild>
              <Link href="/admin/fees/collect">
                <HandCoins className="h-4 w-4" /> Collect fee
              </Link>
            </Button>
          </>
        }
      />

      {error || !data ? (
        <DataFetchError message={error ?? "Failed to load dashboard"} />
      ) : (
        <Dashboard data={data} />
      )}
    </PageWrapper>
  );
}

function Dashboard({ data }: { data: DashboardData }) {
  const { kpis } = data;
  const collectionRate =
    kpis.billedThisMonth > 0 ? Math.round((kpis.collectedThisMonth / kpis.billedThisMonth) * 100) : null;

  return (
    <div className="space-y-6">
      <div className="stat-grid grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          title="Active students"
          value={kpis.students.toLocaleString()}
          hint={kpis.newThisMonth > 0 ? `${kpis.newThisMonth} new admissions this month` : "No new admissions this month"}
          icon={Users}
          tone="brand"
        />
        <StatsCard
          title="Teaching staff"
          value={kpis.teachers.toLocaleString()}
          hint={kpis.teachers > 0 ? `1 teacher per ${Math.max(1, Math.round(kpis.students / kpis.teachers))} students` : "Add your teachers"}
          icon={GraduationCap}
          tone="violet"
        />
        <StatsCard
          title="Collected this month"
          value={formatCompactCurrency(kpis.collectedThisMonth)}
          hint={collectionRate === null ? "No fees billed this month yet" : `${collectionRate}% of ${formatCompactCurrency(kpis.billedThisMonth)} billed`}
          trendUp={collectionRate === null ? undefined : collectionRate >= 70}
          icon={Wallet}
          tone="emerald"
        />
        <StatsCard
          title="Outstanding dues"
          value={formatCompactCurrency(kpis.outstanding)}
          hint={`${kpis.defaulters} student${kpis.defaulters === 1 ? "" : "s"} with unpaid fees`}
          icon={TriangleAlert}
          tone="rose"
        />
      </div>

      <OpsStrip ops={data.ops} />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle>Fee collection</CardTitle>
              <CardDescription className="mt-1">Payments received over the last six months</CardDescription>
            </div>
            <Link href="/admin/reports/fee-report" className="shrink-0 pl-3 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-200">
              Full report
            </Link>
          </CardHeader>
          <FeeTrendChart data={data.feeTrend} />
        </Card>

        <Card>
          <CardHeader className="flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle>Attendance today</CardTitle>
              <CardDescription className="mt-1">Across all active students</CardDescription>
            </div>
          </CardHeader>
          <AttendanceBreakdown counts={data.attendanceToday} />
        </Card>
      </div>

      {data.branches && <BranchComparison rows={data.branches} />}

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Recent payments</CardTitle>
            <Link href="/admin/fees/ledger" className="shrink-0 pl-3 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-200">
              Ledger
            </Link>
          </CardHeader>
          {data.recentPayments.length === 0 ? (
            <EmptyState icon={Wallet} title="No payments yet" description="Collected fees will appear here." className="py-8" />
          ) : (
            <ul className="-mx-2 divide-y divide-slate-100 dark:divide-slate-800">
              {data.recentPayments.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/admin/students/${p.student.id}`}
                    className="flex items-center gap-3 rounded-xl px-2 py-3 transition hover:bg-slate-50 dark:hover:bg-slate-800/60"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                      <HandCoins className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-slate-900 dark:text-white">{p.student.name}</span>
                      <span className="block truncate text-xs text-slate-500">
                        <span className="font-mono">{p.receiptNumber}</span> · {p.student.studentId}
                        {data.branches ? ` · ${p.student.branch.name}` : ""}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="tabular block text-sm font-semibold text-slate-900 dark:text-white">{formatCurrency(p.amount)}</span>
                      <span className="block text-[11px] text-slate-400">
                        {formatDistanceToNow(p.paidAt, { addSuffix: true })}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Notice board</CardTitle>
            <Link href="/admin/notices" className="shrink-0 pl-3 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-200">
              Post notice
            </Link>
          </CardHeader>
          {data.notices.length === 0 ? (
            <EmptyState icon={Megaphone} title="No notices yet" description="Announcements for parents, students and staff appear here." className="py-8" />
          ) : (
            <ul className="space-y-3">
              {data.notices.map((n) => (
                <li key={n.id} className="flex items-start gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold-50 text-gold-700 dark:bg-gold-500/10 dark:text-gold-300">
                    <Megaphone className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{n.title}</p>
                    <p className="text-xs text-slate-500">
                      {formatDistanceToNow(n.createdAt, { addSuffix: true })} · {n.branch?.name ?? "All branches"}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

function BranchComparison({ rows }: { rows: DashboardData["branches"] & object }) {
  return (
    <Card className="p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 p-[var(--card-pad)] pb-4 sm:gap-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Campus performance</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">This month, side by side. Open a campus to manage it.</p>
        </div>
        <Button variant="secondary" size="sm" asChild>
          <Link href="/admin/branches">
            <Building2 className="h-4 w-4" /> Manage branches
          </Link>
        </Button>
      </div>
      {rows.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No branches yet"
          description="Create your first campus to start enrolling students."
          action={
            <Button asChild>
              <Link href="/admin/branches">
                Add branch <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="card-table w-full text-sm sm:min-w-[760px]">
            <thead>
              <tr className="border-y border-slate-100 bg-slate-50/70 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/40">
                <th className="px-6 py-3">Campus</th>
                <th className="px-4 py-3 text-right">Students</th>
                <th className="px-4 py-3 text-right">Teachers</th>
                <th className="px-4 py-3 text-right">Collected</th>
                <th className="w-48 px-4 py-3">Collection rate</th>
                <th className="w-48 px-4 py-3">Attendance today</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map((b) => {
                const rate = b.billedThisMonth > 0 ? (b.collectedThisMonth / b.billedThisMonth) * 100 : null;
                return (
                  <tr key={b.id} className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td data-cell="title" className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-xs font-bold text-brand-600 dark:bg-slate-800 dark:text-brand-200">
                          {b.code.slice(0, 3)}
                        </span>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {b.name}
                            {!b.isActive && <span className="ml-2 text-xs font-medium text-slate-400">Inactive</span>}
                          </p>
                          <p className="text-xs text-slate-500">{b.city ?? b.code}</p>
                        </div>
                      </div>
                    </td>
                    <td data-label="Students" className="tabular px-4 py-3.5 text-right font-medium">{b.students.toLocaleString()}</td>
                    <td data-label="Teachers" className="tabular px-4 py-3.5 text-right font-medium">{b.teachers}</td>
                    <td data-label="Collected" data-cell="full" className="tabular px-4 py-3.5 text-right font-medium">{formatCompactCurrency(b.collectedThisMonth)}</td>
                    <td data-label="Collection rate" className="px-4 py-3.5">
                      <Meter value={rate} label={`${b.name} collection rate`} />
                    </td>
                    <td data-label="Attendance today" className="px-4 py-3.5">
                      <Meter value={b.attendanceRate} tone="good" label={`${b.name} attendance today`} />
                    </td>
                    <td data-cell="actions" className="px-4 py-3.5 text-right">
                      <SwitchBranchButton branchId={b.id} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

function OpsStrip({ ops }: { ops: DashboardData["ops"] }) {
  const items = [
    { href: "/admin/admissions", icon: Inbox, label: "New enquiries", value: ops.newEnquiries.toString(), alert: ops.newEnquiries > 0 },
    { href: "/admin/leaves", icon: Plane, label: "Leave to approve", value: ops.pendingLeaves.toString(), alert: ops.pendingLeaves > 0 },
    {
      href: "/admin/staff/attendance",
      icon: IdCard,
      label: "Staff present today",
      value: ops.staffMarked ? `${ops.staffPresent}/${ops.staffTotal}` : "Not marked",
      alert: ops.staffTotal > 0 && ops.staffMarked === 0,
    },
    { href: "/admin/accounts/expenses", icon: Receipt, label: "Expenses this month", value: formatCompactCurrency(ops.expensesThisMonth), alert: false },
    { href: "/admin/library/issues", icon: BookUp, label: "Overdue library books", value: ops.overdueBooks.toString(), alert: ops.overdueBooks > 0 },
  ];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-3">
      <Card className="p-0 lg:col-span-2">
        <div className="grid grid-cols-2 divide-slate-100 sm:grid-cols-3 xl:grid-cols-5 dark:divide-slate-800">
          {items.map((i) => (
            <Link key={i.href} href={i.href} className="group flex flex-col gap-1 rounded-2xl p-4 transition max-sm:last:col-span-2 max-sm:last:flex-row max-sm:last:items-center max-sm:last:justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50">
              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <i.icon className="h-3.5 w-3.5" /> {i.label}
              </span>
              <span className={cn("tabular font-display text-xl font-bold", i.alert ? "text-amber-600 dark:text-amber-300" : "text-slate-900 dark:text-white")}>
                {i.value}
              </span>
            </Link>
          ))}
        </div>
      </Card>
      <Card className="p-4">
        <div className="mb-2 flex items-center justify-between">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <CalendarDays className="h-3.5 w-3.5" /> Coming up
          </p>
          <Link href="/admin/events" className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-200">
            Calendar
          </Link>
        </div>
        {ops.upcomingEvents.length === 0 ? (
          <p className="text-sm text-slate-500">Nothing scheduled.</p>
        ) : (
          <ul className="space-y-1.5 text-sm">
            {ops.upcomingEvents.map((e) => (
              <li key={e.id} className="flex justify-between gap-3">
                <span className="truncate">
                  {e.type === "HOLIDAY" && <span className="mr-1 font-semibold text-red-600">Holiday ·</span>}
                  {e.title}
                </span>
                <span className="shrink-0 text-slate-500">
                  {e.startDate.toLocaleDateString("en-PK", { day: "numeric", month: "short", timeZone: "UTC" })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
