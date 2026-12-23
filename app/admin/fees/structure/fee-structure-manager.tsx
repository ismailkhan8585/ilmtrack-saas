"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Plus, ReceiptText, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { apiErrorMessage, selectClassName } from "@/lib/api-error";
import type { ClassOption } from "@/lib/class-options";
import { formatCurrency, MONTH_SHORT } from "@/lib/utils";

export type Structure = { id: string; type: string; amount: number; classId: string };

const FEE_TYPES = ["Tuition", "Transport", "Lab", "Computer", "Sports", "Exam", "Admission"];

export function FeeStructureManager({
  initial,
  classes,
  allBranches,
}: {
  initial: Structure[];
  classes: ClassOption[];
  allBranches: boolean;
}) {
  const now = new Date();
  const [structures, setStructures] = useState(initial);
  const [form, setForm] = useState({ classId: "", type: "Tuition", amount: "" });
  const [gen, setGen] = useState({ month: now.getMonth() + 1, year: now.getFullYear(), classId: "" });
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);

  const byClass = useMemo(
    () =>
      classes.map((c) => {
        const items = structures.filter((s) => s.classId === c.id);
        return { cls: c, items, total: items.reduce((sum, s) => sum + s.amount, 0) };
      }),
    [classes, structures]
  );
  const configured = byClass.filter((g) => g.items.length > 0);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!form.classId || !form.type.trim() || !Number(form.amount)) return toast.error("Choose a class, fee type and amount");
    setSaving(true);
    const res = await fetch("/api/fee-structure", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ classId: form.classId, type: form.type.trim(), amount: Number(form.amount) }),
    });
    setSaving(false);
    if (res.ok) {
      const { structure } = await res.json();
      setStructures((s) => [...s, structure]);
      setForm((f) => ({ ...f, amount: "" }));
      toast.success(`${structure.type} fee saved`);
    } else toast.error(await apiErrorMessage(res, "Failed to save"));
  }

  async function remove(s: Structure) {
    if (!confirm(`Remove the ${s.type} fee? Bills already generated are not affected.`)) return;
    const res = await fetch(`/api/fee-structure?id=${s.id}`, { method: "DELETE" });
    if (res.ok) setStructures((all) => all.filter((x) => x.id !== s.id));
    else toast.error("Failed to remove");
  }

  async function generateFees() {
    const scopeText = gen.classId ? classes.find((c) => c.id === gen.classId)?.label : allBranches ? "every campus" : "all classes";
    if (!confirm(`Generate ${MONTH_SHORT[gen.month - 1]} ${gen.year} bills for ${scopeText}? Students already billed for that month are skipped.`)) return;
    setGenerating(true);
    const res = await fetch("/api/fees/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ month: gen.month, year: gen.year, classId: gen.classId || undefined }),
    });
    setGenerating(false);
    if (res.ok) {
      const data = await res.json();
      toast.success(data.created ? `Generated ${data.created} fee bills` : "Everyone is already billed for that month");
    } else toast.error(await apiErrorMessage(res, "Generation failed"));
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Add a fee to a class</CardTitle>
          </CardHeader>
          <form onSubmit={add} className="space-y-4">
            <div>
              <Label required>Class</Label>
              <select className={`mt-1.5 ${selectClassName}`} value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value })}>
                <option value="">Select class</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label required>Fee type</Label>
                <Input className="mt-1.5" list="fee-types" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} />
                <datalist id="fee-types">
                  {FEE_TYPES.map((t) => (
                    <option key={t} value={t} />
                  ))}
                </datalist>
              </div>
              <div>
                <Label required>Monthly amount (Rs.)</Label>
                <Input type="number" min={1} className="mt-1.5" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
              </div>
            </div>
            <Button type="submit" className="w-full" loading={saving}>
              <Plus className="h-4 w-4" /> Save fee
            </Button>
          </form>
        </Card>

        <Card className="relative overflow-hidden border-gold-200 dark:border-gold-500/20">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold-300/30 blur-3xl" />
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-gold-500" /> Generate monthly bills
            </CardTitle>
            <p className="text-sm text-slate-500">
              Creates unpaid bills for every active student from their class&apos;s fees{allBranches ? " — across all campuses" : ""}. Safe to run twice:
              nobody is billed twice for the same month.
            </p>
          </CardHeader>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <Label>Month</Label>
              <select className={`mt-1.5 ${selectClassName}`} value={gen.month} onChange={(e) => setGen({ ...gen, month: Number(e.target.value) })}>
                {MONTH_SHORT.map((m, i) => (
                  <option key={m} value={i + 1}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label>Year</Label>
              <Input type="number" min={2020} max={2100} className="mt-1.5" value={gen.year} onChange={(e) => setGen({ ...gen, year: Number(e.target.value) })} />
            </div>
            <div>
              <Label>Class</Label>
              <select className={`mt-1.5 ${selectClassName}`} value={gen.classId} onChange={(e) => setGen({ ...gen, classId: e.target.value })}>
                <option value="">All classes</option>
                {configured.map(({ cls }) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <Button variant="gold" className="mt-4 w-full" onClick={generateFees} loading={generating} disabled={configured.length === 0}>
            Generate bills
          </Button>
        </Card>
      </div>

      {configured.length === 0 ? (
        <Card>
          <EmptyState icon={ReceiptText} title="No fees configured" description="Add each class's tuition and other monthly charges to start billing." />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {configured.map(({ cls, items, total }) => (
            <Card key={cls.id} className="p-5">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-display font-semibold">{cls.label}</h3>
                <p className="tabular text-sm font-semibold text-brand-600 dark:text-brand-200">{formatCurrency(total)}/mo</p>
              </div>
              <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((s) => (
                  <li key={s.id} className="group flex items-center justify-between py-2 text-sm">
                    <span className="text-slate-600 dark:text-slate-300">{s.type}</span>
                    <span className="flex items-center gap-2">
                      <span className="tabular font-medium">{formatCurrency(s.amount)}</span>
                      <button
                        type="button"
                        onClick={() => remove(s)}
                        aria-label={`Remove ${s.type}`}
                        className="rounded-md p-1 text-slate-300 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
