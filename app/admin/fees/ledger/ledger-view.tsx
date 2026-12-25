"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { BookOpenCheck } from "lucide-react";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { cn, formatCurrency, formatDate, formatPeriod } from "@/lib/utils";

type LedgerEntry = {
  id: string;
  studentId: string;
  type: string;
  amount: number;
  month: number;
  year: number;
  status: string;
  paidAt: string | null;
  discount: number;
  payment: { id: string; receiptNumber: string; method: string } | null;
  student: { name: string; studentId: string; class: { name: string } | null; branch: { name: string } };
};

const FILTERS = [
  { value: "", label: "All" },
  { value: "PAID", label: "Paid" },
  { value: "UNPAID", label: "Unpaid" },
  { value: "PARTIAL", label: "Partial" },
];

export function LedgerView({ showBranch }: { showBranch: boolean }) {
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [loadedStatus, setLoadedStatus] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);

  const load = useCallback(async (opts: { status: string; cursor?: string }) => {
    const params = new URLSearchParams();
    if (opts.status) params.set("status", opts.status);
    if (opts.cursor) params.set("cursor", opts.cursor);
    const res = await fetch(`/api/fees/ledger?${params}`);
    const data = await res.json().catch(() => ({}));
    return { items: (data.ledger ?? []) as LedgerEntry[], next: (data.nextCursor ?? null) as string | null };
  }, []);

  useEffect(() => {
    let cancelled = false;
    load({ status }).then(({ items, next }) => {
      if (cancelled) return;
      setLedger(items);
      setCursor(next);
      setLoadedStatus(status);
    });
    return () => {
      cancelled = true;
    };
  }, [status, load]);

  const loading = loadedStatus !== status;

  async function loadMore() {
    if (!cursor) return;
    setLoadingMore(true);
    const { items, next } = await load({ status, cursor });
    setLedger((l) => [...l, ...items]);
    setCursor(next);
    setLoadingMore(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex w-fit gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setStatus(f.value)}
            className={cn(
              "rounded-lg px-3.5 py-2 text-xs sm:py-1.5 font-semibold transition",
              status === f.value
                ? "bg-brand-500 text-white dark:bg-brand-300 dark:text-brand-950"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : ledger.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900">
          <EmptyState icon={BookOpenCheck} title="No entries" description="Generate monthly bills from Fee Structure to start the ledger." />
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900/80">
          <div className="overflow-x-auto">
            <table className="card-table w-full text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/40">
                <tr>
                  <th className="px-5 py-3">Student</th>
                  {showBranch && <th className="px-5 py-3">Campus</th>}
                  <th className="px-5 py-3">Fee</th>
                  <th className="px-5 py-3">Period</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Paid on</th>
                  <th className="px-5 py-3">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {ledger.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td data-cell="title" className="px-5 py-3">
                      <Link href={`/admin/students/${e.studentId}`} className="font-medium text-slate-900 hover:text-brand-600 dark:text-white">
                        {e.student.name}
                      </Link>
                      <p className="text-xs text-slate-500">
                        <span className="font-mono">{e.student.studentId}</span>
                        {e.student.class ? ` · ${e.student.class.name}` : ""}
                      </p>
                    </td>
                    {showBranch && <td data-label="Campus" className="px-5 py-3 text-slate-600 dark:text-slate-300">{e.student.branch.name}</td>}
                    <td data-label="Fee" className="px-5 py-3">{e.type}</td>
                    <td data-label="Period" className="px-5 py-3 text-slate-600 dark:text-slate-300">{formatPeriod(e.month, e.year)}</td>
                    <td data-label="Amount" className="tabular px-5 py-3 text-right font-medium">{formatCurrency(e.amount)}</td>
                    <td data-label="Status" className="px-5 py-3">
                      <StatusBadge status={e.status} />
                    </td>
                    <td data-label="Paid on" data-cell={e.paidAt ? undefined : "empty"} className="px-5 py-3 text-slate-500">{e.paidAt ? formatDate(e.paidAt) : "—"}</td>
                    <td data-label="Receipt" data-cell={e.payment ? undefined : "empty"} className="px-5 py-3">
                      {e.payment ? (
                        <a
                          href={`/api/fees/receipt?paymentId=${e.payment.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-xs font-medium text-brand-600 hover:underline dark:text-brand-200"
                        >
                          {e.payment.receiptNumber}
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
          {cursor && (
            <div className="border-t border-slate-100 p-3 text-center dark:border-slate-800">
              <Button variant="ghost" size="sm" onClick={loadMore} loading={loadingMore}>
                Load more
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
