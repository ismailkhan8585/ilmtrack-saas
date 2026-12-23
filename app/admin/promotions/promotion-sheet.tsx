"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ArrowRight, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { apiErrorMessage, selectClassName } from "@/lib/api-error";
import type { ClassOption } from "@/lib/class-options";
import { cn } from "@/lib/utils";

type Outcome = "PROMOTED" | "DETAINED" | "GRADUATED";
type Student = { id: string; name: string; studentId: string; section: { name: string } | null; percent: number | null };

const OUTCOMES: { value: Outcome; label: string; on: string }[] = [
  { value: "PROMOTED", label: "Promote", on: "data-[on=true]:bg-emerald-600 data-[on=true]:text-white" },
  { value: "DETAINED", label: "Hold back", on: "data-[on=true]:bg-amber-500 data-[on=true]:text-white" },
  { value: "GRADUATED", label: "Pass out", on: "data-[on=true]:bg-brand-600 data-[on=true]:text-white" },
];

export function PromotionSheet({ classes, sessionName }: { classes: ClassOption[]; sessionName: string | null }) {
  const [fromId, setFromId] = useState("");
  const [toId, setToId] = useState("");
  const [reload, setReload] = useState(0);
  const [data, setData] = useState<{ key: string; students: Student[] } | null>(null);
  const [outcomes, setOutcomes] = useState<Record<string, Outcome>>({});
  const [saving, setSaving] = useState(false);

  const from = classes.find((c) => c.id === fromId);
  // Suggest the next class: the one after this in natural order at the same campus.
  const sameCampus = useMemo(() => classes.filter((c) => c.branchId === from?.branchId && c.id !== fromId), [classes, from, fromId]);

  const key = `${fromId}:${reload}`;
  useEffect(() => {
    if (!fromId) return;
    let cancelled = false;
    fetch(`/api/promotions?classId=${fromId}`)
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        const students: Student[] = d.students ?? [];
        setData({ key, students });
        setOutcomes(Object.fromEntries(students.map((s) => [s.id, "PROMOTED" as Outcome])));
      });
    return () => {
      cancelled = true;
    };
  }, [fromId, key]);

  const loading = !!fromId && data?.key !== key;
  const students = useMemo(() => (fromId && data?.key === key ? data.students : []), [data, fromId, key]);
  const counts = useMemo(() => {
    const c: Record<Outcome, number> = { PROMOTED: 0, DETAINED: 0, GRADUATED: 0 };
    for (const s of students) c[outcomes[s.id] ?? "PROMOTED"]++;
    return c;
  }, [students, outcomes]);

  function pickFrom(id: string) {
    setFromId(id);
    const idx = classes.findIndex((c) => c.id === id);
    const next = classes.slice(idx + 1).find((c) => c.branchId === classes[idx]?.branchId);
    setToId(next?.id ?? "");
  }

  const setAll = (o: Outcome) => setOutcomes(Object.fromEntries(students.map((s) => [s.id, o])));

  async function apply() {
    if (counts.PROMOTED > 0 && !toId) return toast.error("Choose the class to promote into.");
    const to = classes.find((c) => c.id === toId);
    const msg = [
      counts.PROMOTED && `${counts.PROMOTED} to ${to?.name}`,
      counts.DETAINED && `${counts.DETAINED} held back`,
      counts.GRADUATED && `${counts.GRADUATED} passed out`,
    ]
      .filter(Boolean)
      .join(", ");
    if (!confirm(`Apply promotion for ${from?.name}: ${msg}?`)) return;
    setSaving(true);
    const res = await fetch("/api/promotions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fromClassId: fromId, toClassId: toId || undefined, students: students.map((s) => ({ id: s.id, outcome: outcomes[s.id] })) }),
    });
    setSaving(false);
    if (!res.ok) return toast.error(await apiErrorMessage(res, "Promotion failed"));
    toast.success(`Done: ${msg}`);
    setReload((n) => n + 1);
  }

  return (
    <div className="space-y-6">
      <Card className="grid gap-4 p-5 md:grid-cols-[1fr_auto_1fr_auto] md:items-end">
        <div>
          <Label>From class</Label>
          <select className={cn(selectClassName, "mt-1.5")} value={fromId} onChange={(e) => pickFrom(e.target.value)}>
            <option value="">Select a class</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <ArrowRight className="hidden h-5 w-5 text-slate-400 md:mb-2.5 md:block" />
        <div>
          <Label>Promote into</Label>
          <select className={cn(selectClassName, "mt-1.5")} value={toId} onChange={(e) => setToId(e.target.value)} disabled={!fromId}>
            <option value="">No class (everyone passes out / held back)</option>
            {sameCampus.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <Button onClick={apply} loading={saving} disabled={!students.length}>
          Apply promotion
        </Button>
        <p className="text-xs text-slate-500 md:col-span-4">
          {sessionName ? `Recorded against session ${sessionName}. ` : "Tip: mark the current session under Academic Sessions so promotions are recorded against it. "}
          Students keep their section letter if the new class has it. Fees, attendance and results history stay with each student.
        </p>
      </Card>

      {fromId && (
        <Card className="overflow-hidden p-0">
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 p-4 text-sm dark:border-slate-800">
            <span className="mr-2 font-semibold">{students.length} students</span>
            {OUTCOMES.map((o) => (
              <Button key={o.value} size="sm" variant="outline" className="h-8" onClick={() => setAll(o.value)}>
                All: {o.label} ({counts[o.value]})
              </Button>
            ))}
          </div>
          {loading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-11 w-full" />
              ))}
            </div>
          ) : students.length === 0 ? (
            <EmptyState icon={GraduationCap} title="No active students in this class" description="Students already moved on will not appear here." />
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {students.map((s) => (
                <li key={s.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{s.name}</p>
                    <p className="text-xs text-slate-500">
                      <span className="font-mono">{s.studentId}</span>
                      {s.section ? ` · Section ${s.section.name}` : ""}
                      {s.percent !== null && (
                        <span className={cn("ml-1", s.percent < 40 && "font-semibold text-red-600")}> · Recent results {s.percent}%</span>
                      )}
                    </p>
                  </div>
                  <div className="inline-flex self-start rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                    {OUTCOMES.map((o) => (
                      <button
                        key={o.value}
                        type="button"
                        data-on={outcomes[s.id] === o.value}
                        onClick={() => setOutcomes((cur) => ({ ...cur, [s.id]: o.value }))}
                        className={cn("rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 transition dark:text-slate-300", o.on)}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}
