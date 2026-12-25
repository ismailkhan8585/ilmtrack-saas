"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ClipboardCheck, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { apiErrorMessage, selectClassName } from "@/lib/api-error";
import type { ResultSetup } from "@/lib/results-setup";
import { calculateGrade, cn } from "@/lib/utils";

type Mark = { obtained: string; total: string };

export function ResultEntry({ setup, initialExamId }: { setup: ResultSetup; initialExamId?: string }) {
  const initialExam = setup.exams.find((e) => e.id === initialExamId);
  const [classId, setClassId] = useState(initialExam?.classId ?? "");
  const [examId, setExamId] = useState(initialExam?.id ?? "");
  const [subjectId, setSubjectId] = useState("");
  const [defaultTotal, setDefaultTotal] = useState("100");
  const [marks, setMarks] = useState<Record<string, Mark>>({});
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const cls = setup.classes.find((c) => c.id === classId);
  const exams = setup.exams.filter((e) => e.classId === classId);
  const subjects = setup.subjects.filter((s) => cls && s.branchId === cls.branchId && (s.classId === classId || s.classId === null));
  const students = useMemo(() => setup.students.filter((s) => s.classId === classId), [setup.students, classId]);
  const ready = Boolean(classId && examId && subjectId);

  useEffect(() => {
    if (!examId || !subjectId) return;
    let cancelled = false;
    const key = `${examId}:${subjectId}`;
    fetch(`/api/results?examId=${examId}&subjectId=${subjectId}`)
      .then((r) => (r.ok ? r.json() : { results: [] }))
      .then((d: { results: { studentId: string; marksObtained: number; totalMarks: number }[] }) => {
        if (cancelled) return;
        setMarks(
          Object.fromEntries(d.results.map((r) => [r.studentId, { obtained: String(r.marksObtained), total: String(r.totalMarks) }]))
        );
      })
      .finally(() => !cancelled && setLoadedKey(key));
    return () => {
      cancelled = true;
    };
  }, [examId, subjectId]);

  const loadingSaved = ready && loadedKey !== `${examId}:${subjectId}`;
  const markOf = (id: string): Mark => marks[id] ?? { obtained: "", total: defaultTotal };
  const entered = students.filter((s) => markOf(s.id).obtained !== "");
  const invalid = entered.filter((s) => {
    const m = markOf(s.id);
    return Number(m.total) <= 0 || Number(m.obtained) < 0 || Number(m.obtained) > Number(m.total);
  });
  const average =
    entered.length > 0
      ? Math.round(entered.reduce((sum, s) => sum + (Number(markOf(s.id).obtained) / Number(markOf(s.id).total || 1)) * 100, 0) / entered.length)
      : null;

  function update(id: string, field: keyof Mark, value: string) {
    setMarks((prev) => ({ ...prev, [id]: { ...markOf(id), [field]: value } }));
  }

  async function saveAll() {
    if (entered.length === 0) return toast.error("Enter at least one student's marks");
    if (invalid.length > 0) return toast.error("Fix the highlighted rows: obtained marks can't exceed the total");
    setSaving(true);
    const res = await fetch("/api/results", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        examId,
        subjectId,
        entries: entered.map((s) => ({
          studentId: s.id,
          marksObtained: Number(markOf(s.id).obtained),
          totalMarks: Number(markOf(s.id).total),
        })),
      }),
    });
    setSaving(false);
    if (res.ok) toast.success(`Saved marks for ${entered.length} students`);
    else toast.error(await apiErrorMessage(res, "Failed to save results"));
  }

  if (setup.classes.length === 0) {
    return (
      <Card>
        <EmptyState icon={ClipboardCheck} title="No classes available" description="Results are entered per class. Add classes and schedule an exam first." />
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <Card className="grid grid-cols-2 gap-3 p-4 sm:gap-4 sm:p-5 md:grid-cols-4">
        <Field label="Class">
          <select
            className={selectClassName}
            value={classId}
            onChange={(e) => {
              setClassId(e.target.value);
              setExamId("");
              setSubjectId("");
              setMarks({});
            }}
          >
            <option value="" disabled>
              Select class
            </option>
            {setup.classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Exam">
          <select className={selectClassName} value={examId} disabled={!classId} onChange={(e) => setExamId(e.target.value)}>
            <option value="" disabled>
              {classId && exams.length === 0 ? "No exams for this class" : "Select exam"}
            </option>
            {exams.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Subject">
          <select className={selectClassName} value={subjectId} disabled={!classId} onChange={(e) => setSubjectId(e.target.value)}>
            <option value="" disabled>
              {classId && subjects.length === 0 ? "No subjects for this class" : "Select subject"}
            </option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Default total marks">
          <input
            type="number"
            min={1}
            className={selectClassName}
            value={defaultTotal}
            onChange={(e) => setDefaultTotal(e.target.value)}
          />
        </Field>
      </Card>

      {!ready ? (
        <p className="rounded-2xl border border-dashed border-slate-300 py-12 text-center text-sm text-slate-500 dark:border-slate-700">
          Choose a class, exam and subject to open the marks sheet.
        </p>
      ) : students.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 py-12 text-center text-sm text-slate-500 dark:border-slate-700">
          No active students in this class.
        </p>
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:px-5 sm:py-4 dark:border-slate-800">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {loadingSaved ? (
                "Loading saved marks…"
              ) : (
                <>
                  <span className="tabular font-semibold">{entered.length}</span>/{students.length} entered
                  {average !== null && (
                    <>
                      {" "}· class average <span className="tabular font-semibold">{average}%</span>
                    </>
                  )}
                </>
              )}
            </p>
            <Button onClick={saveAll} loading={saving} disabled={loadingSaved}>
              <Save className="h-4 w-4" /> Save marks
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50/70 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:bg-slate-800/40">
                <tr>
                  <th className="px-3 py-3 sm:px-5">Student</th>
                  <th className="w-20 px-1.5 py-3 sm:w-32 sm:px-3">
                    <span className="sm:hidden">Marks</span>
                    <span className="hidden sm:inline">Obtained</span>
                  </th>
                  <th className="w-20 px-1.5 py-3 sm:w-32 sm:px-3">Total</th>
                  <th className="hidden w-24 px-3 py-3 sm:table-cell">%</th>
                  <th className="w-12 px-1.5 py-3 sm:w-20 sm:px-3">
                    <span className="sm:hidden">Gr.</span>
                    <span className="hidden sm:inline">Grade</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {students.map((s) => {
                  const m = markOf(s.id);
                  const has = m.obtained !== "";
                  const pct = has && Number(m.total) > 0 ? (Number(m.obtained) / Number(m.total)) * 100 : null;
                  const bad = has && (pct === null || pct > 100 || Number(m.obtained) < 0);
                  return (
                    <tr key={s.id} className={cn(bad && "bg-red-50/60 dark:bg-red-500/5")}>
                      <td className="px-3 py-2.5 sm:px-5">
                        <p className="font-medium text-slate-900 dark:text-white">{s.name}</p>
                        <p className="font-mono text-xs text-slate-500">{s.studentId}</p>
                      </td>
                      <td className="px-1.5 py-2.5 sm:px-3">
                        <input
                          type="number"
                          inputMode="decimal"
                          min={0}
                          aria-label={`Marks obtained by ${s.name}`}
                          className={cn(selectClassName, "h-10 px-2 sm:h-9 sm:px-3", bad && "border-red-400")}
                          value={m.obtained}
                          placeholder="—"
                          onChange={(e) => update(s.id, "obtained", e.target.value)}
                        />
                      </td>
                      <td className="px-1.5 py-2.5 sm:px-3">
                        <input
                          type="number"
                          min={1}
                          aria-label={`Total marks for ${s.name}`}
                          className={cn(selectClassName, "h-10 px-2 sm:h-9 sm:px-3")}
                          value={m.total}
                          onChange={(e) => update(s.id, "total", e.target.value)}
                        />
                      </td>
                      <td className="tabular hidden px-3 py-2.5 text-slate-600 sm:table-cell dark:text-slate-300">{pct === null ? "—" : `${Math.round(pct)}%`}</td>
                      <td className="px-1.5 py-2.5 font-display sm:px-3 font-bold text-brand-600 dark:text-brand-200">
                        {pct === null || bad ? "—" : calculateGrade(pct)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-500">
      {label}
      {children}
    </label>
  );
}
