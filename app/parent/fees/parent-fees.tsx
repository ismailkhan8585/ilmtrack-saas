"use client";

import { useEffect, useState } from "react";
import { ChildSelector, type ChildOption } from "@/components/shared/child-selector";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";

export function ParentFees({ childList }: { childList: ChildOption[] }) {
  const [childId, setChildId] = useState(childList[0]?.id ?? "");
  const [fees, setFees] = useState<{ id: string; type: string; month: number; year: number; amount: number; status: string }[]>([]);

  useEffect(() => {
    if (!childId) return;
    fetch(`/api/fees?studentId=${childId}`)
      .then((r) => r.json())
      .then((d) => setFees(d.fees ?? []));
  }, [childId]);

  return (
    <div>
      <ChildSelector options={childList} value={childId} onChange={setChildId} />
      <Card>
        <CardContent className="pt-6">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left font-semibold text-gray-700">
                <th className="pb-2">Type</th>
                <th className="pb-2">Period</th>
                <th className="pb-2">Amount</th>
                <th className="pb-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {fees.map((f) => (
                <tr key={f.id} className="border-b">
                  <td className="py-2">{f.type}</td>
                  <td>{f.month}/{f.year}</td>
                  <td>{formatCurrency(f.amount)}</td>
                  <td>
                    <Badge variant={f.status === "PAID" ? "paid" : "unpaid"}>{f.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
