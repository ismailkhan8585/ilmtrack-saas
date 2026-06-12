"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatsCard } from "@/components/charts/stats-card";
import { CalendarCheck } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function AttendanceReportView() {
  const [data, setData] = useState<{
    summary: { present: number; absent: number; total: number; rate: number };
    daily: { date: string; rate: number; present: number; absent: number }[];
  } | null>(null);

  useEffect(() => {
    fetch("/api/reports/attendance?days=30").then((r) => r.json()).then(setData);
  }, []);

  if (!data) return <Skeleton className="h-96 w-full" />;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-3">
        <StatsCard title="Attendance Rate" value={`${data.summary.rate}%`} icon={CalendarCheck} trendUp={data.summary.rate >= 80} />
        <StatsCard title="Present" value={data.summary.present} icon={CalendarCheck} accentColor="border-green-500" iconBg="bg-green-500/10 text-green-600" />
        <StatsCard title="Absent" value={data.summary.absent} icon={CalendarCheck} accentColor="border-red-500" iconBg="bg-red-500/10 text-red-600" trendUp={false} />
      </div>
      <Card>
        <CardHeader><CardTitle>Daily Rate (Last 30 Days)</CardTitle></CardHeader>
        <CardContent>
          <div className="flex h-48 items-end gap-1">
            {data.daily.map((d) => (
              <div
                key={d.date}
                className="flex-1 rounded-t bg-brand-500 transition-all hover:bg-brand-600"
                style={{ height: `${Math.max(d.rate, 5)}%` }}
                title={`${d.date}: ${d.rate}%`}
              />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
