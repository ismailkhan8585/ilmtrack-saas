import { ArrowDownRight, ArrowUpRight, Landmark, Scale } from "lucide-react";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatsCard } from "@/components/charts/stats-card";
import { Meter } from "@/components/charts/meter";
import { DataFetchError } from "@/components/shared/data-fetch-error";
import { loadFinanceReport, type FinanceReport } from "@/lib/finance";
import { requireAdminScope, runSchoolQuery } from "@/lib/server-data";
import { cn, formatCurrency } from "@/lib/utils";

const money = (n: number) => (n === 0 ? <span className="text-slate-400">—</span> : formatCurrency(n));

export default async function FinanceReportPage() {
  const { scope } = await requireAdminScope();
  let report: FinanceReport | null = null;
  let error: string | null = null;
  try {
    report = await runSchoolQuery("reports.finance", scope.schoolId, () => loadFinanceReport(scope));
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load report";
  }

  return (
    <PageWrapper>
      <PageHeader
        title="Profit & Loss"
        description="Money received (fees and other income) against money paid out (expenses and salaries), month by month."
      />
      {error || !report ? (
        <DataFetchError message={error ?? "Failed to load report"} />
      ) : (
        <div className="space-y-6">
          <div className="stat-grid grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatsCard title="Income, 12 months" value={formatCurrency(report.totals.income)} icon={ArrowUpRight} tone="emerald" hint="Fee payments + other income" />
            <StatsCard title="Spending, 12 months" value={formatCurrency(report.totals.outgoing)} icon={ArrowDownRight} tone="rose" hint={`incl. ${formatCurrency(report.totals.salaries)} salaries`} />
            <StatsCard
              title="Net, 12 months"
              value={formatCurrency(report.totals.net)}
              icon={Scale}
              tone={report.totals.net >= 0 ? "brand" : "rose"}
              hint={report.totals.net >= 0 ? "Surplus" : "Deficit"}
            />
            <StatsCard
              title="This month"
              value={formatCurrency(report.current.net)}
              icon={Landmark}
              tone={report.current.net >= 0 ? "gold" : "rose"}
              hint={`${formatCurrency(report.current.fees + report.current.otherIncome)} in · ${formatCurrency(report.current.expenses + report.current.salaries)} out`}
            />
          </div>

          <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-3">
            <Card className="overflow-hidden p-0 xl:col-span-2">
              <CardHeader className="px-4 pt-4 sm:px-6 sm:pt-6">
                <CardTitle>Monthly statement</CardTitle>
                <CardDescription>Cash basis: counted in the month the money moved.</CardDescription>
              </CardHeader>
              <div className="overflow-x-auto">
                <table className="card-table w-full text-sm [&_td]:xl:max-2xl:px-4 [&_th]:xl:max-2xl:px-4">
                  <thead className="border-y border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/40">
                    <tr>
                      <th className="px-5 py-3 text-left">Month</th>
                      <th className="px-5 py-3 text-right">Fees</th>
                      <th className="px-5 py-3 text-right">Other income</th>
                      <th className="px-5 py-3 text-right">Expenses</th>
                      <th className="px-5 py-3 text-right">Salaries</th>
                      <th className="px-5 py-3 text-right">Net</th>
                    </tr>
                  </thead>
                  <tbody className="tabular divide-y divide-slate-100 dark:divide-slate-800">
                    {[...report.months].reverse().map((m) => (
                      <tr key={m.label}>
                        <td data-cell="title" className="px-5 py-2.5 font-medium">{m.label}</td>
                        <td data-label="Fees" className="px-5 py-2.5 text-right">{money(m.fees)}</td>
                        <td data-label="Other income" className="px-5 py-2.5 text-right">{money(m.otherIncome)}</td>
                        <td data-label="Expenses" className="px-5 py-2.5 text-right">{money(m.expenses)}</td>
                        <td data-label="Salaries" className="px-5 py-2.5 text-right">{money(m.salaries)}</td>
                        <td data-label="Net" data-cell="full" className={cn("px-5 py-2.5 text-right font-semibold", m.net < 0 ? "text-red-600" : "text-emerald-700 dark:text-emerald-300")}>
                          {formatCurrency(m.net)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Where the money goes</CardTitle>
                <CardDescription>Top expense categories, 12 months (excluding salaries).</CardDescription>
              </CardHeader>
              {report.topExpenses.length === 0 ? (
                <p className="text-sm text-slate-500">No expenses recorded yet.</p>
              ) : (
                <ul className="space-y-4">
                  {report.topExpenses.map((c) => (
                    <li key={c.category}>
                      <div className="mb-1.5 flex justify-between text-sm">
                        <span className="font-medium">{c.category}</span>
                        <span className="tabular text-slate-600 dark:text-slate-300">{formatCurrency(c.amount)}</span>
                      </div>
                      <Meter value={Math.round((c.amount / report.topExpenses[0].amount) * 100)} />
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </div>
      )}
    </PageWrapper>
  );
}
