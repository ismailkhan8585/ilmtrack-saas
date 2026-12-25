import Link from "next/link";
import { AlertCircle, CheckCircle2, Percent, Wallet } from "lucide-react";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatsCard } from "@/components/charts/stats-card";
import { FeeTrendChart } from "@/components/charts/fee-trend-chart";
import { Meter } from "@/components/charts/meter";
import { DataFetchError } from "@/components/shared/data-fetch-error";
import { loadFeeReport, type FeeReport } from "@/lib/reports";
import { requireAdminScope, runSchoolQuery } from "@/lib/server-data";
import { formatCurrency, formatDate, formatPeriod } from "@/lib/utils";

export default async function FeeReportPage() {
  const { scope } = await requireAdminScope();
  let report: FeeReport | null = null;
  let error: string | null = null;
  try {
    report = await runSchoolQuery("reports.fee", scope.schoolId, () => loadFeeReport(scope));
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load report";
  }

  return (
    <PageWrapper>
      <PageHeader title="Fee reports" description="Collections, outstanding dues and monthly trend over the last 12 months." />
      {error || !report ? (
        <DataFetchError message={error ?? "Failed to load report"} />
      ) : (
        <div className="space-y-6">
          <div className="stat-grid grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatsCard title="Total collected" value={formatCurrency(report.summary.totalCollected)} icon={Wallet} tone="emerald" hint={`${report.summary.paidCount} paid bills`} />
            <StatsCard title="Outstanding" value={formatCurrency(report.summary.totalOutstanding)} icon={AlertCircle} tone="rose" hint={`${report.summary.unpaidCount} unpaid bills`} />
            <StatsCard
              title="Collection rate"
              value={report.summary.collectionRate === null ? "—" : `${report.summary.collectionRate}%`}
              icon={Percent}
              tone="brand"
              hint="Collected ÷ everything billed"
            />
            <StatsCard
              title="This month"
              value={formatCurrency(report.byMonth.at(-1)?.collected ?? 0)}
              icon={CheckCircle2}
              tone="gold"
              hint={`of ${formatCurrency(report.byMonth.at(-1)?.billed ?? 0)} billed`}
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Monthly collections</CardTitle>
              <CardDescription>Amount collected against fees billed for each month. Hover a bar for details.</CardDescription>
            </CardHeader>
            <FeeTrendChart data={report.byMonth} height={300} />
            <details className="mt-4 text-sm">
              <summary className="cursor-pointer font-medium text-brand-600 dark:text-brand-200">Show as table</summary>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full">
                  <thead className="text-left text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="py-2">Month</th>
                      <th className="py-2 text-right">Billed</th>
                      <th className="py-2 text-right">Collected</th>
                      <th className="py-2 text-right">Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {report.byMonth.map((m) => (
                      <tr key={`${m.year}-${m.month}`}>
                        <td className="py-2">{formatPeriod(m.month, m.year)}</td>
                        <td className="tabular py-2 text-right">{formatCurrency(m.billed)}</td>
                        <td className="tabular py-2 text-right">{formatCurrency(m.collected)}</td>
                        <td className="tabular py-2 text-right">{m.billed ? `${Math.round((m.collected / m.billed) * 100)}%` : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </Card>

          <div className="grid gap-6 xl:grid-cols-2">
            {report.byBranch.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>By campus</CardTitle>
                  <CardDescription>Share of each campus&apos;s billed fees that has been collected.</CardDescription>
                </CardHeader>
                <ul className="space-y-4">
                  {report.byBranch.map((b) => (
                    <li key={b.id}>
                      <div className="mb-1.5 flex justify-between text-sm">
                        <span className="font-medium">{b.name}</span>
                        <span className="tabular text-slate-500">
                          {formatCurrency(b.collected)} / {formatCurrency(b.billed)}
                        </span>
                      </div>
                      <Meter value={b.rate} label={`${b.name} collection rate`} />
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            <Card className={report.byBranch.length === 0 ? "xl:col-span-2" : undefined}>
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <CardTitle>Recent payments</CardTitle>
                <Link href="/admin/fees/ledger" className="text-sm font-semibold text-brand-600 hover:underline dark:text-brand-200">
                  Full ledger
                </Link>
              </CardHeader>
              {report.recentTransactions.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">No payments yet.</p>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {report.recentTransactions.map((t) => (
                    <li key={t.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                      <div className="min-w-0">
                        <Link href={`/admin/students/${t.studentId}`} className="font-medium hover:text-brand-600">
                          {t.student.name}
                        </Link>
                        <p className="truncate text-xs text-slate-500">
                          <a href={`/api/fees/receipt?paymentId=${t.id}`} target="_blank" rel="noopener noreferrer" className="font-mono hover:text-brand-600">
                            {t.receiptNumber}
                          </a>{" "}
                          · {t._count.fees} item{t._count.fees === 1 ? "" : "s"}
                          {scope.branchId ? "" : ` · ${t.student.branch.name}`}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="tabular font-semibold">{formatCurrency(t.amount)}</p>
                        <p className="text-xs text-slate-500">{formatDate(t.paidAt)}</p>
                      </div>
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
