"use client";

import dynamic from "next/dynamic";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const FeeBarChart = dynamic(
  () => import("@/components/charts/fee-bar-chart").then((m) => m.FeeBarChart),
  { ssr: false, loading: () => <div className="h-[300px] skeleton-shimmer rounded-xl" /> }
);

const AttendancePieChart = dynamic(
  () =>
    import("@/components/charts/attendance-pie-chart").then((m) => m.AttendancePieChart),
  { ssr: false, loading: () => <div className="h-[300px] skeleton-shimmer rounded-xl" /> }
);

export function DashboardCharts() {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Monthly Fee Collection</CardTitle>
        </CardHeader>
        <CardContent>
          <FeeBarChart />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Today&apos;s Attendance</CardTitle>
        </CardHeader>
        <CardContent>
          <AttendancePieChart />
        </CardContent>
      </Card>
    </div>
  );
}
