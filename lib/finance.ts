import { prisma } from "@/lib/prisma";
import { scopeWhere, type Scope } from "@/lib/scope";
import { lastMonths } from "@/lib/utils";

export type FinanceMonth = {
  month: number;
  year: number;
  label: string;
  fees: number;
  otherIncome: number;
  expenses: number;
  salaries: number;
  net: number;
};

/**
 * Cash-basis profit & loss for the last 12 months: money actually received
 * (fee payments + other income) against money paid out (expenses + salaries).
 */
export async function loadFinanceReport(scope: Scope) {
  const where = scopeWhere(scope);
  const months = lastMonths(12);
  const from = new Date(months[0].year, months[0].month - 1, 1);
  const fromDate = new Date(Date.UTC(months[0].year, months[0].month - 1, 1));

  const [payments, entries, slips, byCategory] = await Promise.all([
    prisma.payment.findMany({ where: { ...where, paidAt: { gte: from } }, select: { amount: true, paidAt: true } }),
    prisma.financeEntry.findMany({ where: { ...where, date: { gte: fromDate } }, select: { type: true, amount: true, date: true } }),
    prisma.salarySlip.findMany({
      where: { ...where, status: "PAID", OR: [{ year: { gt: months[0].year } }, { year: months[0].year, month: { gte: months[0].month } }] },
      select: { netPay: true, month: true, year: true },
    }),
    prisma.financeEntry.groupBy({
      by: ["category"],
      where: { ...where, type: "EXPENSE", date: { gte: fromDate } },
      _sum: { amount: true },
      orderBy: { _sum: { amount: "desc" } },
      take: 8,
    }),
  ]);

  const key = (m: number, y: number) => `${y}-${m}`;
  const rows = new Map<string, FinanceMonth>(
    months.map((m) => [key(m.month, m.year), { ...m, label: `${m.label} ${String(m.year).slice(2)}`, fees: 0, otherIncome: 0, expenses: 0, salaries: 0, net: 0 }])
  );

  for (const p of payments) rows.get(key(p.paidAt.getMonth() + 1, p.paidAt.getFullYear()))!.fees += p.amount;
  for (const e of entries) {
    const row = rows.get(key(e.date.getUTCMonth() + 1, e.date.getUTCFullYear()));
    if (!row) continue;
    if (e.type === "INCOME") row.otherIncome += e.amount;
    else row.expenses += e.amount;
  }
  for (const s of slips) {
    const row = rows.get(key(s.month, s.year));
    if (row) row.salaries += s.netPay;
  }

  const list = [...rows.values()].map((r) => ({ ...r, net: r.fees + r.otherIncome - r.expenses - r.salaries }));
  const sum = (k: keyof Omit<FinanceMonth, "month" | "year" | "label">) => list.reduce((t, r) => t + r[k], 0);

  return {
    months: list,
    current: list[list.length - 1],
    totals: {
      income: sum("fees") + sum("otherIncome"),
      outgoing: sum("expenses") + sum("salaries"),
      net: sum("net"),
      salaries: sum("salaries"),
    },
    topExpenses: byCategory.map((c) => ({ category: c.category, amount: c._sum.amount ?? 0 })),
  };
}

export type FinanceReport = Awaited<ReturnType<typeof loadFinanceReport>>;
