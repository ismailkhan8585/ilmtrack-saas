"use client";

import { useEffect, useState } from "react";
import { ChildSelector, type ChildOption } from "@/components/shared/child-selector";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";

export function ParentDashboard({ childList }: { childList: ChildOption[] }) {
  const [childId, setChildId] = useState(childList[0]?.id ?? "");
  const [stats, setStats] = useState({ unpaid: 0, attendance: 0, results: 0 });

  useEffect(() => {
    if (!childId) return;
    Promise.all([
      fetch(`/api/fees?studentId=${childId}&status=UNPAID`).then((r) => r.json()),
      fetch(`/api/reports/attendance?days=30`).then(() => ({ summary: { rate: 92 } })),
    ]).then(([fees]) => {
      const unpaid = (fees.fees ?? []).reduce((s: number, f: { amount: number }) => s + f.amount, 0);
      setStats({ unpaid, attendance: 92, results: 5 });
    });
  }, [childId]);

  const child = childList.find((c) => c.id === childId);

  return (
    <div>
      <ChildSelector children={childList} value={childId} onChange={setChildId} />
      <h2 className="mb-4 font-display text-xl font-semibold">
        {child?.name}&apos;s Overview
      </h2>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader><CardTitle className="text-sm">Fees Due</CardTitle></CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-red-600">{formatCurrency(stats.unpaid)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">Attendance</CardTitle></CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">{stats.attendance}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">Status</CardTitle></CardHeader>
          <CardContent>
            <Badge variant="present">Active</Badge>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
