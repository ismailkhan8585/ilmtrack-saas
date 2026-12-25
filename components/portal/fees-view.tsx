import { CheckCircle2, Wallet } from "lucide-react";
import { StatusBadge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import type { loadFees } from "@/lib/student-portal";
import { formatCurrency, formatDate, formatPeriod } from "@/lib/utils";

type Data = Awaited<ReturnType<typeof loadFees>>;

export function FeesView({ data, contactPhone }: { data: Data; contactPhone?: string | null }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
        {data.dueTotal > 0 ? (
          <div className="rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50 to-white p-5 sm:p-6 dark:border-rose-500/30 dark:from-rose-500/10 dark:to-transparent">
            <p className="flex items-center gap-2 text-sm font-semibold text-rose-700 dark:text-rose-300">
              <Wallet className="h-4 w-4" /> Outstanding dues
            </p>
            <p className="tabular mt-2 font-display text-2xl font-bold sm:text-3xl text-slate-900 dark:text-white">{formatCurrency(data.dueTotal)}</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {data.dueCount} unpaid bill{data.dueCount === 1 ? "" : "s"}. Pay at the campus accounts office
              {contactPhone ? ` or call ${contactPhone}` : ""}.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-5 sm:p-6 dark:border-emerald-500/30 dark:from-emerald-500/10 dark:to-transparent">
            <p className="flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4" /> All clear
            </p>
            <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">No outstanding fees</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Thank you for paying on time.</p>
          </div>
        )}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900/80">
          <p className="text-sm font-semibold text-slate-500">Paid to date</p>
          <p className="tabular mt-2 font-display text-2xl font-bold sm:text-3xl text-slate-900 dark:text-white">{formatCurrency(data.paidTotal)}</p>
          <p className="mt-1 text-sm text-slate-500">After discounts, across all recorded months.</p>
        </div>
      </div>

      <Card className="overflow-hidden p-0">
        <CardHeader className="px-4 pt-4 sm:px-6 sm:pt-6">
          <CardTitle>Fee history</CardTitle>
        </CardHeader>
        {data.fees.length === 0 ? (
          <p className="px-6 pb-8 text-sm text-slate-500">No fee records yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="card-table w-full text-sm">
              <thead className="border-y border-slate-100 bg-slate-50/70 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/40">
                <tr>
                  <th className="px-6 py-3">Period</th>
                  <th className="px-6 py-3">Fee</th>
                  <th className="px-6 py-3 text-right">Amount</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Paid on</th>
                  <th className="px-6 py-3">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.fees.map((f) => (
                  <tr key={f.id}>
                    <td data-label="Period" className="px-6 py-3 font-medium">{formatPeriod(f.month, f.year)}</td>
                    <td data-label="Fee" className="px-6 py-3 text-slate-600 dark:text-slate-300">{f.type}</td>
                    <td data-label="Amount" className="tabular px-6 py-3 text-right max-sm:font-semibold">{formatCurrency(f.amount)}</td>
                    <td data-label="Status" className="px-6 py-3">
                      <StatusBadge status={f.status} />
                    </td>
                    <td data-label="Paid on" data-cell={f.paidAt ? undefined : "empty"} className="px-6 py-3 text-slate-500">{f.paidAt ? formatDate(f.paidAt) : "—"}</td>
                    <td data-label="Receipt" data-cell={f.payment ? undefined : "empty"} className="px-6 py-3">
                      {f.payment ? (
                        <a
                          href={`/api/fees/receipt?paymentId=${f.payment.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-xs font-medium text-brand-600 hover:underline dark:text-brand-200"
                        >
                          {f.payment.receiptNumber}
                        </a>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
