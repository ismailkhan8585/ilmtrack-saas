"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { CalendarRange, ClipboardList, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { apiErrorMessage, selectClassName } from "@/lib/api-error";
import type { ClassOption } from "@/lib/class-options";
import { cn, formatDate } from "@/lib/utils";

export type Exam = {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  class: { name: string };
  branch: { name: string };
  resultCount: number;
};

const blank = { name: "", classId: "", startDate: "", endDate: "" };

function phase(exam: Exam) {
  const now = Date.now();
  const start = new Date(exam.startDate).getTime();
  const end = new Date(exam.endDate).getTime() + 86_400_000;
  if (now < start) return { label: "Upcoming", cls: "bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-500/10 dark:text-sky-300" };
  if (now <= end) return { label: "In progress", cls: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300" };
  return { label: "Completed", cls: "bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-800 dark:text-slate-300" };
}

export function ExamsManager({ initial, classes, showBranch }: { initial: Exam[]; classes: ClassOption[]; showBranch: boolean }) {
  const [exams, setExams] = useState(initial);
  const [form, setForm] = useState(blank);
  const [loading, setLoading] = useState(false);

  async function createExam(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/exams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    if (res.ok) {
      const { exam } = await res.json();
      setExams((all) => [{ ...exam, resultCount: 0 }, ...all].sort((a, b) => b.startDate.localeCompare(a.startDate)));
      setForm(blank);
      toast.success(`${exam.name} scheduled`);
    } else {
      toast.error(await apiErrorMessage(res, "Failed to create exam"));
    }
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-3">
      <Card className="lg:sticky lg:top-24">
        <CardHeader>
          <CardTitle>Schedule an exam</CardTitle>
        </CardHeader>
        <form onSubmit={createExam} className="space-y-4">
          <div>
            <Label required>Exam name</Label>
            <Input className="mt-1.5" required placeholder="e.g. Mid-Term 2026" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <Label required>Class</Label>
            <select required className={`mt-1.5 ${selectClassName}`} value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value })}>
              <option value="" disabled>
                Select class
              </option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label required>Starts</Label>
              <Input type="date" required className="mt-1.5" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div>
              <Label required>Ends</Label>
              <Input type="date" required min={form.startDate || undefined} className="mt-1.5" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            </div>
          </div>
          <Button type="submit" className="w-full" loading={loading}>
            <Plus className="h-4 w-4" /> Schedule exam
          </Button>
        </form>
      </Card>

      <div className="space-y-3 lg:col-span-2">
        {exams.length === 0 ? (
          <Card>
            <EmptyState icon={ClipboardList} title="No exams scheduled" description="Schedule mid-terms, finals or monthly tests. Report cards are generated from their results." />
          </Card>
        ) : (
          exams.map((exam) => {
            const p = phase(exam);
            return (
              <Card key={exam.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-slate-800 dark:text-brand-200">
                  <CalendarRange className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-slate-900 dark:text-white">{exam.name}</p>
                    <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset", p.cls)}>{p.label}</span>
                  </div>
                  <p className="text-sm text-slate-500">
                    {exam.class.name}
                    {showBranch ? ` · ${exam.branch.name}` : ""} · {formatDate(exam.startDate)} – {formatDate(exam.endDate)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-500">
                    <span className="tabular font-semibold text-slate-700 dark:text-slate-200">{exam.resultCount}</span> marks entered
                  </span>
                  <Button variant="soft" size="sm" asChild>
                    <Link href={`/admin/results?exam=${exam.id}`}>Enter results</Link>
                  </Button>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
