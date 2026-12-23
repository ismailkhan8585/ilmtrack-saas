import { FeeStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { scopeWhere, type Scope } from "@/lib/scope";
import { lastMonths, toDateInputValue } from "@/lib/utils";
import type { FeeTrendPoint } from "@/components/charts/fee-trend-chart";
import type { AttendanceCounts } from "@/components/charts/attendance-breakdown";

export type BranchRow = {
  id: string;
  name: string;
  code: string;
  city: string | null;
  isActive: boolean;
  students: number;
  teachers: number;
  collectedThisMonth: number;
  billedThisMonth: number;
  outstanding: number;
  attendanceRate: number | null;
};

export type DashboardData = {
  kpis: {
    students: number;
    newThisMonth: number;
    teachers: number;
    collectedThisMonth: number;
    billedThisMonth: number;
    outstanding: number;
    defaulters: number;
  };
  attendanceToday: AttendanceCounts;
  feeTrend: FeeTrendPoint[];
  branches: BranchRow[] | null;
  recentPayments: {
    id: string;
    amount: number;
    receiptNumber: string;
    paidAt: Date;
    student: { id: string; name: string; studentId: string; branch: { name: string } };
  }[];
  notices: { id: string; title: string; createdAt: Date; branch: { name: string } | null }[];
  /** Front-office to-dos across the other modules. */
  ops: {
    newEnquiries: number;
    pendingLeaves: number;
    staffMarked: number;
    staffPresent: number;
    staffTotal: number;
    expensesThisMonth: number;
    overdueBooks: number;
    upcomingEvents: { id: string; title: string; type: string; startDate: Date }[];
  };
};

async function loadOps(scope: Scope, today: Date, monthStartDate: Date): Promise<DashboardData["ops"]> {
  const where = scopeWhere(scope);
  const [newEnquiries, pendingLeaves, staffGroups, staffTotal, expenses, overdueBooks, upcomingEvents] = await Promise.all([
    prisma.admissionEnquiry.count({ where: { ...where, status: "NEW" } }),
    prisma.leaveRequest.count({ where: { ...where, status: "PENDING" } }),
    prisma.staffAttendance.groupBy({ by: ["status"], where: { ...where, date: today }, _count: true }),
    prisma.staff.count({ where: { ...where, status: { not: "RESIGNED" } } }),
    prisma.financeEntry.aggregate({ where: { ...where, type: "EXPENSE", date: { gte: monthStartDate } }, _sum: { amount: true } }),
    prisma.bookIssue.count({ where: { ...where, status: "ISSUED", dueDate: { lt: today } } }),
    prisma.event.findMany({
      where: {
        schoolId: scope.schoolId,
        endDate: { gte: today },
        ...(scope.branchId ? { OR: [{ branchId: null }, { branchId: scope.branchId }] } : {}),
      },
      orderBy: { startDate: "asc" },
      take: 4,
      select: { id: true, title: true, type: true, startDate: true },
    }),
  ]);
  const staffMarked = staffGroups.reduce((t, g) => t + g._count, 0);
  const staffPresent = staffGroups.filter((g) => g.status === "PRESENT" || g.status === "LATE").reduce((t, g) => t + g._count, 0);
  return {
    newEnquiries,
    pendingLeaves,
    staffMarked,
    staffPresent,
    staffTotal,
    expensesThisMonth: expenses._sum.amount ?? 0,
    overdueBooks,
    upcomingEvents,
  };
}

type Sums = { _sum: { amount: number | null; discount?: number | null } };

/** Rupees actually due/received: billed amount minus any discount given. */
const net = (r: Sums) => (r._sum.amount ?? 0) - (r._sum.discount ?? 0);

const sumBy = <T extends Sums>(rows: T[], key: (r: T) => string) => new Map(rows.map((r) => [key(r), net(r)]));

const NOT_PAID = { not: FeeStatus.PAID };

export async function loadDashboard(scope: Scope): Promise<DashboardData> {
  const where = scopeWhere(scope);
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  const monthStart = new Date(year, now.getMonth(), 1);
  const today = new Date(toDateInputValue(now));
  const months = lastMonths(6, now);

  const [
    students,
    newThisMonth,
    teachers,
    collected,
    billed,
    outstanding,
    defaulterGroups,
    attendanceGroups,
    paidByMonth,
    billedByMonth,
    recentPayments,
    notices,
  ] = await Promise.all([
    prisma.student.count({ where: { ...where, status: "ACTIVE" } }),
    prisma.student.count({ where: { ...where, createdAt: { gte: monthStart } } }),
    prisma.teacher.count({ where }),
    prisma.fee.aggregate({ where: { ...where, status: FeeStatus.PAID, month, year }, _sum: { amount: true, discount: true } }),
    prisma.fee.aggregate({ where: { ...where, month, year }, _sum: { amount: true } }),
    prisma.fee.aggregate({ where: { ...where, status: NOT_PAID }, _sum: { amount: true } }),
    prisma.fee.groupBy({ by: ["studentId"], where: { ...where, status: NOT_PAID } }),
    prisma.attendance.groupBy({ by: ["status"], where: { ...where, date: today }, _count: true }),
    prisma.fee.groupBy({
      by: ["month", "year"],
      where: { ...where, status: FeeStatus.PAID, year: { gte: months[0].year } },
      _sum: { amount: true, discount: true },
    }),
    prisma.fee.groupBy({
      by: ["month", "year"],
      where: { ...where, year: { gte: months[0].year } },
      _sum: { amount: true },
    }),
    prisma.payment.findMany({
      where,
      orderBy: { paidAt: "desc" },
      take: 6,
      select: {
        id: true,
        amount: true,
        receiptNumber: true,
        paidAt: true,
        student: { select: { id: true, name: true, studentId: true, branch: { select: { name: true } } } },
      },
    }),
    prisma.notice.findMany({
      where: {
        schoolId: scope.schoolId,
        ...(scope.branchId ? { OR: [{ branchId: null }, { branchId: scope.branchId }] } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 4,
      select: { id: true, title: true, createdAt: true, branch: { select: { name: true } } },
    }),
  ]);

  const att = Object.fromEntries(attendanceGroups.map((g) => [g.status, g._count])) as Record<string, number>;
  const markedToday = attendanceGroups.reduce((s, g) => s + g._count, 0);

  const monthKey = (m: number, y: number) => `${y}-${m}`;
  const paidMap = sumBy(paidByMonth, (r) => monthKey(r.month, r.year));
  const billedMap = sumBy(billedByMonth, (r) => monthKey(r.month, r.year));

  return {
    kpis: {
      students,
      newThisMonth,
      teachers,
      collectedThisMonth: net(collected),
      billedThisMonth: net(billed),
      outstanding: net(outstanding),
      defaulters: defaulterGroups.length,
    },
    attendanceToday: {
      present: att.PRESENT ?? 0,
      late: att.LATE ?? 0,
      absent: att.ABSENT ?? 0,
      leave: att.LEAVE ?? 0,
      unmarked: Math.max(students - markedToday, 0),
    },
    feeTrend: months.map((m) => ({
      label: m.label,
      year: m.year,
      collected: paidMap.get(monthKey(m.month, m.year)) ?? 0,
      billed: billedMap.get(monthKey(m.month, m.year)) ?? 0,
    })),
    branches: scope.branchId ? null : await loadBranchComparison(scope.schoolId, month, year, today),
    recentPayments,
    notices,
    ops: await loadOps(scope, today, new Date(Date.UTC(year, month - 1, 1))),
  };
}

/** Owner's consolidated view: one row per campus. */
async function loadBranchComparison(schoolId: string, month: number, year: number, today: Date): Promise<BranchRow[]> {
  const where = { schoolId };
  const [branches, students, teachers, paid, billed, outstanding, present, marked] = await Promise.all([
    prisma.branch.findMany({
      where,
      orderBy: [{ isActive: "desc" }, { createdAt: "asc" }],
      select: { id: true, name: true, code: true, city: true, isActive: true },
    }),
    prisma.student.groupBy({ by: ["branchId"], where: { ...where, status: "ACTIVE" }, _count: true }),
    prisma.teacher.groupBy({ by: ["branchId"], where, _count: true }),
    prisma.fee.groupBy({ by: ["branchId"], where: { ...where, status: FeeStatus.PAID, month, year }, _sum: { amount: true, discount: true } }),
    prisma.fee.groupBy({ by: ["branchId"], where: { ...where, month, year }, _sum: { amount: true } }),
    prisma.fee.groupBy({ by: ["branchId"], where: { ...where, status: NOT_PAID }, _sum: { amount: true } }),
    prisma.attendance.groupBy({
      by: ["branchId"],
      where: { ...where, date: today, status: { in: ["PRESENT", "LATE"] } },
      _count: true,
    }),
    prisma.attendance.groupBy({ by: ["branchId"], where: { ...where, date: today }, _count: true }),
  ]);

  const count = (rows: { branchId: string; _count: number }[]) => new Map(rows.map((r) => [r.branchId, r._count]));
  const sum = (rows: ({ branchId: string } & Sums)[]) => new Map(rows.map((r) => [r.branchId, net(r)]));

  const s = count(students), t = count(teachers), p = count(present), mk = count(marked);
  const pd = sum(paid), bl = sum(billed), os = sum(outstanding);

  return branches.map((b) => ({
    ...b,
    students: s.get(b.id) ?? 0,
    teachers: t.get(b.id) ?? 0,
    collectedThisMonth: pd.get(b.id) ?? 0,
    billedThisMonth: bl.get(b.id) ?? 0,
    outstanding: os.get(b.id) ?? 0,
    attendanceRate: mk.get(b.id) ? Math.round(((p.get(b.id) ?? 0) / mk.get(b.id)!) * 100) : null,
  }));
}
