"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

type Defaulter = {
  student: {
    id: string;
    name: string;
    studentId: string;
    phone: string | null;
    class: { name: string } | null;
  };
  totalDue: number;
  fees: { type: string; month: number; year: number; amount: number }[];
};

export function DefaultersList() {
  const [defaulters, setDefaulters] = useState<Defaulter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/fees/defaulters")
      .then((r) => r.json())
      .then((d) => setDefaulters(d.defaulters ?? []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  if (defaulters.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-gray-600">
          No fee defaulters — great job!
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {defaulters.map((d) => (
        <Card key={d.student.id} hover>
          <CardContent className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">{d.student.name}</p>
              <p className="text-sm text-gray-600">
                {d.student.studentId} · {d.student.class?.name ?? "No class"}
                {d.student.phone && ` · ${d.student.phone}`}
              </p>
              <p className="mt-1 text-xs text-gray-600">
                {d.fees.length} unpaid fee(s)
              </p>
            </div>
            <div className="flex items-center gap-4">
              <p className="text-xl font-bold text-red-600">
                {formatCurrency(d.totalDue)}
              </p>
              <Button variant="gold" size="sm" asChild>
                <Link href="/school-admin/fees/collect">Collect</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
