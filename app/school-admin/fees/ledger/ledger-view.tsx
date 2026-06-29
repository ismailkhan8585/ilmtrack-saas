"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

type LedgerEntry = {
  id: string;
  type: string;
  amount: number;
  month: number;
  year: number;
  status: string;
  paidAt: string | null;
  student: { name: string; studentId: string; class: { name: string } | null };
};

export function LedgerView() {
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/fees/ledger")
      .then((r) => r.json())
      .then((d) => setLedger(d.ledger ?? []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    );
  }

  return (
    <Card>
      <CardContent className="p-0">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-gray-800">
            <tr>
              <th className="px-6 py-3 text-left">Student</th>
              <th className="px-6 py-3 text-left">Type</th>
              <th className="px-6 py-3 text-left">Period</th>
              <th className="px-6 py-3 text-left">Amount</th>
              <th className="px-6 py-3 text-left">Status</th>
              <th className="px-6 py-3 text-left">Paid</th>
            </tr>
          </thead>
          <tbody>
            {ledger.map((e, i) => (
              <tr key={e.id} className={i % 2 === 0 ? "bg-gray-50/30" : ""}>
                <td className="px-6 py-3">
                  <p className="font-medium">{e.student.name}</p>
                  <p className="text-xs text-gray-600">{e.student.studentId}</p>
                </td>
                <td className="px-6 py-3">{e.type}</td>
                <td className="px-6 py-3">{e.month}/{e.year}</td>
                <td className="px-6 py-3 font-medium">{formatCurrency(e.amount)}</td>
                <td className="px-6 py-3">
                  <Badge variant={e.status === "PAID" ? "paid" : "unpaid"}>{e.status}</Badge>
                </td>
                <td className="px-6 py-3 text-gray-600">
                  {e.paidAt ? formatDate(e.paidAt) : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
