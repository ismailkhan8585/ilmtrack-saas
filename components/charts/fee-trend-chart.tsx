"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCompactCurrency, formatCurrency } from "@/lib/utils";

export type FeeTrendPoint = {
  label: string;
  year: number;
  collected: number;
  billed: number;
};

/** Monthly fee collection — one series, so no legend; the tooltip adds billed. */
export function FeeTrendChart({ data, height = 280 }: { data: FeeTrendPoint[]; height?: number }) {
  const empty = data.every((d) => d.collected === 0);

  return (
    <div className="relative" style={{ height }}>
      {empty && (
        <p className="absolute inset-0 z-10 flex items-center justify-center text-sm text-slate-500">
          No payments recorded in this period yet
        </p>
      )}
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }} barCategoryGap="28%">
          <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: "var(--chart-axis)" }}
            dy={6}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={64}
            tick={{ fontSize: 12, fill: "var(--chart-axis)" }}
            tickFormatter={(v: number) => (v === 0 ? "0" : formatCompactCurrency(v))}
          />
          <Tooltip
            cursor={{ fill: "var(--chart-grid)", opacity: 0.5 }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const p = payload[0].payload as FeeTrendPoint;
              const rate = p.billed > 0 ? Math.round((p.collected / p.billed) * 100) : null;
              return (
                <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-xl dark:border-slate-700 dark:bg-slate-900">
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {p.label} {p.year}
                  </p>
                  <p className="mt-1 text-slate-600 dark:text-slate-300">
                    Collected <span className="tabular font-semibold text-slate-900 dark:text-white">{formatCurrency(p.collected)}</span>
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">
                    Billed <span className="tabular font-semibold text-slate-900 dark:text-white">{formatCurrency(p.billed)}</span>
                  </p>
                  {rate !== null && <p className="mt-1 text-slate-500">{rate}% of billed collected</p>}
                </div>
              );
            }}
          />
          <Bar
            dataKey="collected"
            name="Collected"
            fill="var(--chart-series-1)"
            radius={[4, 4, 0, 0]}
            maxBarSize={36}
            animationDuration={600}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
