"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { format } from "date-fns";

export type AttendanceTrendPoint = {
  date: string;
  rate: number;
  present: number;
  late: number;
  absent: number;
  leave: number;
  total: number;
};

/** Daily attendance rate — a single 2px line with a soft fill and crosshair tooltip. */
export function AttendanceTrendChart({ data, height = 280 }: { data: AttendanceTrendPoint[]; height?: number }) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center text-sm text-slate-500" style={{ height }}>
        No attendance recorded in this period
      </div>
    );
  }

  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="att-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-series-1)" stopOpacity={0.22} />
              <stop offset="100%" stopColor="var(--chart-series-1)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            minTickGap={24}
            tick={{ fontSize: 12, fill: "var(--chart-axis)" }}
            tickFormatter={(d: string) => format(new Date(d), "d MMM")}
            dy={6}
          />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            tickLine={false}
            axisLine={false}
            width={44}
            tick={{ fontSize: 12, fill: "var(--chart-axis)" }}
            tickFormatter={(v: number) => `${v}%`}
          />
          <Tooltip
            cursor={{ stroke: "var(--chart-axis)", strokeDasharray: "3 3" }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const p = payload[0].payload as AttendanceTrendPoint;
              return (
                <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-xl dark:border-slate-700 dark:bg-slate-900">
                  <p className="font-semibold text-slate-900 dark:text-white">{format(new Date(p.date), "EEE, d MMM yyyy")}</p>
                  <p className="mt-1 text-slate-600 dark:text-slate-300">
                    Attendance <span className="tabular font-semibold text-slate-900 dark:text-white">{p.rate}%</span>
                  </p>
                  <p className="tabular text-slate-500">
                    {p.present + p.late} present · {p.absent} absent · {p.leave} leave
                  </p>
                </div>
              );
            }}
          />
          <Area
            type="monotone"
            dataKey="rate"
            stroke="var(--chart-series-1)"
            strokeWidth={2}
            fill="url(#att-fill)"
            dot={false}
            activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--color-surface, #fff)" }}
            animationDuration={600}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
