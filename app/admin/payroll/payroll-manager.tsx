"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Banknote, Calculator, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/ui/badge";
import { apiErrorMessage, selectClassName } from "@/lib/api-error";
import { cn, formatCurrency, formatDate, MONTH_SHORT } from "@/lib/utils";

type Slip = {
  id: string;
  basic: number;
  allowances: number;
  deductions: number;
  netPay: number;
  status: "PAID" | "UNPAID";
  paidAt: string | null;
  method: string | null;
  note: string | null;
  staff: { id: string; name: string; designation: string; department: string | null; bankAccount: string | null };
  branch: { name: string };
};

const METHODS = [
  { value: "BANK", label: "Bank transfer" },
  { value: "CASH", label: "Cash" },
  { value: "JAZZCASH", label: "JazzCash" },
  { value: "EASYPAISA", label: "EasyPaisa" },
];

export function PayrollManager({ showBranch }: { showBranch: boolean }) {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [reload, setReload] = useState(0);
  const [data, setData] = useState<{ key: string; slips: Slip[]; missing: number } | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [method, setMethod] = useState("BANK");
  const [busy, setBusy] = useState(false);
  const [adjusting, setAdjusting] = useState<Slip | null>(null);
  const [adjust, setAdjust] = useState({ allowances: "0", deductions: "0", note: "" });

  const key = `${year}-${month}-${reload}`;
  useEffect(() => {
    let cancelled = false;
    fetch(`/api/payroll?month=${month}&year=${year}`)
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        setData({ key, slips: d.slips ?? [], missing: d.missing ?? 0 });
        setSelected(new Set());
      });
    return () => {
      cancelled = true;
    };
  }, [key, month, year]);

  const loading = data?.key !== key;
  const slips = useMemo(() => data?.slips ?? [], [data]);
  const totals = useMemo(() => {
    const t = { net: 0, paid: 0, unpaid: 0 };
    for (const s of slips) {
      t.net += s.netPay;
      if (s.status === "PAID") t.paid += s.netPay;
      else t.unpaid += s.netPay;
    }
    return t;
  }, [slips]);
  const unpaidIds = slips.filter((s) => s.status === "UNPAID").map((s) => s.id);

  async function post(body: object, success: (d: Record<string, number>) => string) {
    setBusy(true);
    const res = await fetch("/api/payroll", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    setBusy(false);
    if (!res.ok) {
      toast.error(await apiErrorMessage(res, "Something went wrong"));
      return false;
    }
    toast.success(success(await res.json()));
    setReload((n) => n + 1);
    return true;
  }

  const years = [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1];

  return (
    <div className="space-y-6">
      <div className="stat-grid grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total payroll", value: totals.net, tone: "text-slate-900 dark:text-white" },
          { label: "Paid", value: totals.paid, tone: "text-emerald-600 dark:text-emerald-300" },
          { label: "Still to pay", value: totals.unpaid, tone: "text-red-600 dark:text-red-300" },
        ].map((s) => (
          <Card key={s.label} className="p-4 sm:p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{s.label}</p>
            {loading ? <Skeleton className="mt-2 h-8 w-28" /> : <p className={cn("tabular mt-1.5 font-display text-lg font-bold sm:text-2xl", s.tone)}>{formatCurrency(s.value)}</p>}
          </Card>
        ))}
      </div>

      <Card className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
        <div className="flex gap-2">
          <select className={cn(selectClassName, "flex-1 sm:w-32 sm:flex-none")} value={month} onChange={(e) => setMonth(Number(e.target.value))} aria-label="Month">
            {MONTH_SHORT.map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
          <select className={cn(selectClassName, "flex-1 sm:w-28 sm:flex-none")} value={year} onChange={(e) => setYear(Number(e.target.value))} aria-label="Year">
            {years.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </div>
        {data && data.missing > 0 && !loading && (
          <Button variant="gold" loading={busy} onClick={() => post({ action: "generate", month, year }, (d) => `${d.created} salary slips created`)}>
            <Calculator className="h-4 w-4" /> Generate {data.missing} slip{data.missing === 1 ? "" : "s"}
          </Button>
        )}
        <div className="flex items-center gap-2 sm:flex-wrap lg:ml-auto">
          <select className={cn(selectClassName, "min-w-0 flex-1 sm:w-40 sm:flex-none")} value={method} onChange={(e) => setMethod(e.target.value)} aria-label="Payment method">
            {METHODS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
          <Button
            disabled={selected.size === 0}
            loading={busy}
            onClick={() => post({ action: "pay", ids: [...selected], method }, (d) => `${d.paid} salaries marked paid`)}
          >
            <Banknote className="h-4 w-4" /> Pay {selected.size || ""} selected
          </Button>
        </div>
      </Card>

      <Card className="overflow-hidden p-0">
        {loading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : slips.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title={`No payroll for ${MONTH_SHORT[month - 1]} ${year}`}
            description="Generate slips to calculate each person's pay. Unexcused absences are deducted automatically."
          />
        ) : (
          <div className="overflow-x-auto">
            {/* The header row (and its "select all") is hidden on phones. */}
            {unpaidIds.length > 0 && (
              <label className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/70 px-4 py-3 text-sm font-medium md:hidden dark:border-slate-800 dark:bg-slate-800/40">
                <input
                  type="checkbox"
                  className="h-5 w-5 accent-brand-600"
                  checked={unpaidIds.every((id) => selected.has(id))}
                  onChange={(e) => setSelected(new Set(e.target.checked ? unpaidIds : []))}
                />
                Select all unpaid ({unpaidIds.length})
              </label>
            )}
            <table className="card-table w-full text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/40">
                <tr>
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      aria-label="Select all unpaid"
                      className="h-4 w-4 accent-brand-600"
                      checked={unpaidIds.length > 0 && unpaidIds.every((id) => selected.has(id))}
                      onChange={(e) => setSelected(new Set(e.target.checked ? unpaidIds : []))}
                    />
                  </th>
                  <th className="px-4 py-3">Staff member</th>
                  {showBranch && <th className="px-4 py-3">Campus</th>}
                  <th className="px-4 py-3 text-right">Basic</th>
                  <th className="px-4 py-3 text-right">Allowances</th>
                  <th className="px-4 py-3 text-right">Deductions</th>
                  <th className="px-4 py-3 text-right">Net pay</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {slips.map((s) => (
                  <tr key={s.id}>
                    <td data-label={s.status === "UNPAID" ? "Select to pay" : undefined} data-cell={s.status === "UNPAID" ? undefined : "empty"} className="px-4 py-3 max-md:order-last">
                      {s.status === "UNPAID" && (
                        <input
                          type="checkbox"
                          aria-label={`Select ${s.staff.name}`}
                          className="h-4 w-4 accent-brand-600 max-md:h-6 max-md:w-6"
                          checked={selected.has(s.id)}
                          onChange={(e) =>
                            setSelected((cur) => {
                              const next = new Set(cur);
                              if (e.target.checked) next.add(s.id);
                              else next.delete(s.id);
                              return next;
                            })
                          }
                        />
                      )}
                    </td>
                    <td data-cell="title" className="px-4 py-3">
                      <p className="font-medium">{s.staff.name}</p>
                      <p className="text-xs text-slate-500">
                        {s.staff.designation}
                        {s.note ? ` · ${s.note}` : ""}
                      </p>
                    </td>
                    {showBranch && <td data-label="Campus" className="px-4 py-3 text-slate-600 dark:text-slate-300">{s.branch.name}</td>}
                    <td data-label="Basic" className="tabular px-4 py-3 text-right">{formatCurrency(s.basic)}</td>
                    <td data-label="Allowances" data-cell={s.allowances ? undefined : "empty"} className="tabular px-4 py-3 text-right text-emerald-700 dark:text-emerald-300">{s.allowances ? `+${formatCurrency(s.allowances)}` : "—"}</td>
                    <td data-label="Deductions" data-cell={s.deductions ? undefined : "empty"} className="tabular px-4 py-3 text-right text-red-600">{s.deductions ? `−${formatCurrency(s.deductions)}` : "—"}</td>
                    <td data-label="Net pay" className="tabular px-4 py-3 text-right font-semibold">{formatCurrency(s.netPay)}</td>
                    <td data-label="Status" className="px-4 py-3">
                      <StatusBadge status={s.status} />
                      {s.paidAt && <p className="mt-0.5 text-xs text-slate-500">{formatDate(s.paidAt)}</p>}
                    </td>
                    <td className="px-4 py-3 text-right max-md:order-last max-md:self-end">
                      {s.status === "UNPAID" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8"
                          onClick={() => {
                            setAdjust({ allowances: String(s.allowances), deductions: String(s.deductions), note: s.note ?? "" });
                            setAdjusting(s);
                          }}
                        >
                          Adjust
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Dialog open={!!adjusting} onOpenChange={(o) => !o && setAdjusting(null)}>
        <DialogContent className="max-w-md sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Adjust {adjusting?.staff.name}&apos;s pay</DialogTitle>
          </DialogHeader>
          <form
            className="grid gap-4"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!adjusting) return;
              const ok = await post(
                { action: "adjust", id: adjusting.id, allowances: Number(adjust.allowances) || 0, deductions: Number(adjust.deductions) || 0, note: adjust.note },
                () => "Salary slip updated"
              );
              if (ok) setAdjusting(null);
            }}
          >
            <p className="text-sm text-slate-500">Basic salary {formatCurrency(adjusting?.basic ?? 0)}</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Allowances / bonus</Label>
                <Input className="mt-1.5" type="number" min={0} value={adjust.allowances} onChange={(e) => setAdjust({ ...adjust, allowances: e.target.value })} />
              </div>
              <div>
                <Label>Deductions</Label>
                <Input className="mt-1.5" type="number" min={0} value={adjust.deductions} onChange={(e) => setAdjust({ ...adjust, deductions: e.target.value })} />
              </div>
            </div>
            <div>
              <Label>Note</Label>
              <Input className="mt-1.5" value={adjust.note} onChange={(e) => setAdjust({ ...adjust, note: e.target.value })} placeholder="e.g. Eid bonus, advance recovery" />
            </div>
            <p className="text-sm">
              Net pay:{" "}
              <span className="tabular font-semibold">
                {formatCurrency(Math.max(0, (adjusting?.basic ?? 0) + (Number(adjust.allowances) || 0) - (Number(adjust.deductions) || 0)))}
              </span>
            </p>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setAdjusting(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={busy}>
                Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
