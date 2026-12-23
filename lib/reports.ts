import { FeeStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { scopeWhere, type Scope } from "@/lib/scope";
import { lastMonths } from "@/lib/utils";

/** Fee collection analytics for the caller's branch scope. */
export async function loadFeeReport(scope: Scope) {
  const where = scopeWhere(scope);
  const months = lastMonths(12);
  const notPaid = { not: FeeStatus.PAID };

  const [paid, unpaid, paidByMonth, dueByMonth, recent, byBranchPaid, byBranchBilled, branches] = await Promise.all([
    prisma.fee.aggregate({ where: { ...where, status: FeeStatus.PAID }, _sum: { amount: true, discount: true }, _count: true }),
    prisma.fee.aggregate({ where: { ...where, status: notPaid }, _sum: { amount: true }, _count: true }),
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
      select: {
        id: true,
        receiptNumber: true,
        method: true,
        amount: true,
        paidAt: true,
        studentId: true,
        _count: { select: { fees: true } },
        student: { select: { name: true, studentId: true, branch: { select: { name: true } } } },
      },
      orderBy: { paidAt: "desc" },
      take: 15,
    }),
    scope.branchId
      ? Promise.resolve([])
      : prisma.fee.groupBy({ by: ["branchId"], where: { ...where, status: FeeStatus.PAID }, _sum: { amount: true, discount: true } }),
    scope.branchId ? Promise.resolve([]) : prisma.fee.groupBy({ by: ["branchId"], where, _sum: { amount: true } }),
    scope.branchId
      ? Promise.resolve([])
      : prisma.branch.findMany({ where: { schoolId: scope.schoolId }, select: { id: true, name: true }, orderBy: { createdAt: "asc" } }),
  ]);

  const key = (m: number, y: number) => `${y}-${m}`;
  const paidMap = new Map(paidByMonth.map((r) => [key(r.month, r.year), (r._sum.amount ?? 0) - (r._sum.discount ?? 0)]));
  const dueMap = new Map(dueByMonth.map((r) => [key(r.month, r.year), r._sum.amount ?? 0]));
  const branchPaid = new Map(byBranchPaid.map((r) => [r.branchId, (r._sum.amount ?? 0) - (r._sum.discount ?? 0)]));
  const branchBilled = new Map(byBranchBilled.map((r) => [r.branchId, r._sum.amount ?? 0]));

  const totalCollected = (paid._sum.amount ?? 0) - (paid._sum.discount ?? 0);
  const totalOutstanding = unpaid._sum.amount ?? 0;

  return {
    summary: {
      totalCollected,
      paidCount: paid._count,
      totalOutstanding,
      unpaidCount: unpaid._count,
      collectionRate:
        totalCollected + totalOutstanding > 0 ? Math.round((totalCollected / (totalCollected + totalOutstanding)) * 100) : null,
    },
    byMonth: months.map(({ month, year, label }) => ({
      month,
      year,
      label,
      collected: paidMap.get(key(month, year)) ?? 0,
      billed: dueMap.get(key(month, year)) ?? 0,
    })),
    byBranch: branches.map((b) => {
      const collected = branchPaid.get(b.id) ?? 0;
      const billed = branchBilled.get(b.id) ?? 0;
      return { id: b.id, name: b.name, collected, billed, rate: billed > 0 ? Math.round((collected / billed) * 100) : null };
    }),
    recentTransactions: recent.map((r) => ({ ...r, paidAt: r.paidAt.toISOString() })),
  };
}

export type FeeReport = Awaited<ReturnType<typeof loadFeeReport>>;

/** Daily attendance and per-class rates for the last `days` days. */
export async function loadAttendanceReport(scope: Scope, days: number) {
  const span = Math.min(Math.max(Math.round(days) || 30, 1), 180);
  const from = new Date();
  from.setHours(0, 0, 0, 0);
  from.setDate(from.getDate() - span);

  const records = await prisma.attendance.findMany({
    where: { ...scopeWhere(scope), date: { gte: from } },
    select: { date: true, status: true, student: { select: { classId: true } } },
  });

  type Day = { present: number; absent: number; leave: number; late: number; total: number };
  const empty = (): Day => ({ present: 0, absent: 0, leave: 0, late: 0, total: 0 });
  const byDate = new Map<string, Day>();
  const byClass = new Map<string, Day>();
  const totals = empty();

  for (const r of records) {
    const dateKey = r.date.toISOString().split("T")[0];
    const day = byDate.get(dateKey) ?? empty();
    const classKey = r.student.classId ?? "none";
    const cls = byClass.get(classKey) ?? empty();
    for (const bucket of [day, cls, totals]) {
      bucket.total++;
      if (r.status === "PRESENT") bucket.present++;
      else if (r.status === "LATE") bucket.late++;
      else if (r.status === "ABSENT") bucket.absent++;
      else if (r.status === "LEAVE") bucket.leave++;
    }
    byDate.set(dateKey, day);
    byClass.set(classKey, cls);
  }

  const rate = (d: Day) => (d.total > 0 ? Math.round(((d.present + d.late) / d.total) * 100) : 0);

  const classIds = [...byClass.keys()].filter((k) => k !== "none");
  const classes = classIds.length
    ? await prisma.class.findMany({
        where: { id: { in: classIds } },
        select: { id: true, name: true, branch: { select: { name: true } } },
      })
    : [];
  const className = new Map(classes.map((c) => [c.id, scope.branchId ? c.name : `${c.name} · ${c.branch.name}`]));

  return {
    days: span,
    summary: { ...totals, rate: rate(totals), daysRecorded: byDate.size },
    daily: [...byDate.entries()]
      .map(([date, stats]) => ({ date, ...stats, rate: rate(stats) }))
      .sort((a, b) => a.date.localeCompare(b.date)),
    byClass: [...byClass.entries()]
      .map(([id, stats]) => ({ id, name: className.get(id) ?? "Unassigned", ...stats, rate: rate(stats) }))
      .sort((a, b) => a.rate - b.rate),
  };
}

export type AttendanceReport = Awaited<ReturnType<typeof loadAttendanceReport>>;
