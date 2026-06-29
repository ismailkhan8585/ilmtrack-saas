"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatsCard } from "@/components/charts/stats-card";
import { Wallet, AlertCircle } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

const FeeBarChart = dynamic(
  () => import("@/components/charts/fee-bar-chart").then((m) => m.FeeBarChart),
  { ssr: false, loading: () => <Skeleton className="h-[300px]" /> }
);

export function FeeReportView() {
  const [data, setData] = useState<{
    summary: { totalCollected: number; totalOutstanding: number; paidCount: number; unpaidCount: number };
    recentTransactions: { id: string; amount: number; paidAt: string | null; student: { name: string; studentId: string } }[];
  } | null>(null);

  useEffect(() => {
    fetch("/api/reports/fee").then((r) => r.json()).then(setData);
  }, []);

  if (!data) return <Skeleton className="h-96 w-full" />;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <StatsCard
          title="Total Collected"
          value={formatCurrency(data.summary.totalCollected)}
          icon={Wallet}
          trend={`${data.summary.paidCount} payments`}
          trendUp
        />
        <StatsCard
          title="Outstanding"
          value={formatCurrency(data.summary.totalOutstanding)}
          icon={AlertCircle}
          accentColor="border-red-500"
          iconBg="bg-red-500/10 text-red-600"
          trend={`${data.summary.unpaidCount} unpaid`}
          trendUp={false}
        />
      </div>
      <Card>
        <CardHeader><CardTitle>Collection Trend</CardTitle></CardHeader>
        <CardContent><FeeBarChart /></CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Recent Transactions</CardTitle></CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left font-semibold text-gray-700">
                <th className="pb-2">Student</th>
                <th className="pb-2">Amount</th>
                <th className="pb-2">Date</th>
              </tr>
            </thead>
            <tbody>
              {data.recentTransactions.map((t) => (
                <tr key={t.id} className="border-b">
                  <td className="py-2">{t.student.name}</td>
                  <td>{formatCurrency(t.amount)}</td>
                  <td>{t.paidAt ? formatDate(t.paidAt) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
