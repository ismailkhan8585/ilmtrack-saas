"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { TimetableGrid, type TimetableSlot } from "@/components/timetable/timetable-grid";
import { apiErrorMessage, selectClassName } from "@/lib/api-error";

type Subject = { id: string; name: string; classId: string | null };
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function addMinutes(time: string, mins: number) {
  const [h, m] = time.split(":").map(Number);
  const total = Math.min(h * 60 + m + mins, 23 * 60 + 59);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

export function TimetableManager({
  classes,
  subjects,
  teachers,
}: {
  classes: { id: string; name: string }[];
  subjects: Subject[];
  teachers: { id: string; user: { name: string } }[];
}) {
  const [classId, setClassId] = useState(classes[0]?.id ?? "");
  const [slots, setSlots] = useState<TimetableSlot[]>([]);
  const [loadedClass, setLoadedClass] = useState<string | null>(null);
  const [form, setForm] = useState({ day: "0", period: "1", startTime: "08:00", endTime: "08:40", subjectId: "", teacherId: "" });
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const classSubjects = subjects.filter((s) => s.classId === classId || s.classId === null);

  useEffect(() => {
    if (!classId) return;
    let cancelled = false;
    fetch(`/api/timetable?classId=${classId}`)
      .then((r) => r.json())
      .then((d) => !cancelled && setSlots(d.slots ?? []))
      .finally(() => !cancelled && setLoadedClass(classId));
    return () => {
      cancelled = true;
    };
  }, [classId]);

  const loadingSlots = !!classId && loadedClass !== classId;

  function prefill(day: number, period: number) {
    // Reuse times from the same period on another day, if any.
    const sibling = slots.find((s) => s.period === period);
    setForm((f) => ({
      ...f,
      day: String(day),
      period: String(period),
      startTime: sibling?.startTime ?? f.startTime,
      endTime: sibling?.endTime ?? f.endTime,
    }));
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  async function addSlot(e: React.FormEvent) {
    e.preventDefault();
    if (!classId || !form.subjectId) return toast.error("Choose a subject");
    setLoading(true);
    const res = await fetch("/api/timetable", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        classId,
        day: Number(form.day),
        period: Number(form.period),
        startTime: form.startTime,
        endTime: form.endTime,
        subjectId: form.subjectId,
        teacherId: form.teacherId || undefined,
      }),
    });
    setLoading(false);
    if (res.ok) {
      const { slot } = await res.json();
      setSlots((s) => [...s, slot]);
      // Move on to the next period with sensible times.
      const length = Math.max(
        5,
        (Number(form.endTime.slice(0, 2)) * 60 + Number(form.endTime.slice(3))) -
          (Number(form.startTime.slice(0, 2)) * 60 + Number(form.startTime.slice(3)))
      );
      setForm((f) => ({
        ...f,
        period: String(Math.min(12, Number(f.period) + 1)),
        startTime: f.endTime,
        endTime: addMinutes(f.endTime, length),
        subjectId: "",
        teacherId: "",
      }));
      toast.success("Period added");
    } else toast.error(await apiErrorMessage(res, "Failed to add period"));
  }

  async function deleteSlot(id: string) {
    const res = await fetch(`/api/timetable?id=${id}`, { method: "DELETE" });
    if (res.ok) setSlots((s) => s.filter((x) => x.id !== id));
    else toast.error("Failed to remove period");
  }

  if (classes.length === 0) {
    return <p className="rounded-2xl border border-dashed border-slate-300 py-12 text-center text-sm text-slate-500">Add classes first, then build their timetables here.</p>;
  }

  return (
    <div className="space-y-5">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {classes.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setClassId(c.id)}
            className={
              c.id === classId
                ? "whitespace-nowrap rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white dark:bg-brand-300 dark:text-brand-950"
                : "whitespace-nowrap rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            }
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-4">
        <Card className="xl:sticky xl:top-24">
          <CardHeader>
            <CardTitle>Add a period</CardTitle>
            <p className="text-sm text-slate-500">Tip: click any empty cell to start there.</p>
          </CardHeader>
          <form ref={formRef} onSubmit={addSlot} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label>Day</Label>
                <select className={`mt-1 ${selectClassName}`} value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value })}>
                  {DAYS.map((d, i) => (
                    <option key={d} value={i}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Period</Label>
                <Input type="number" min={1} max={12} className="mt-1" value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label>Starts</Label>
                <Input type="time" className="mt-1" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
              </div>
              <div>
                <Label>Ends</Label>
                <Input type="time" className="mt-1" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
              </div>
            </div>
            <div>
              <Label required>Subject</Label>
              <select className={`mt-1 ${selectClassName}`} value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })}>
                <option value="">{classSubjects.length ? "Select subject" : "No subjects for this class"}</option>
                {classSubjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label>Teacher</Label>
              <select className={`mt-1 ${selectClassName}`} value={form.teacherId} onChange={(e) => setForm({ ...form, teacherId: e.target.value })}>
                <option value="">Not assigned</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.user.name}
                  </option>
                ))}
              </select>
            </div>
            <Button type="submit" className="w-full" loading={loading}>
              <Plus className="h-4 w-4" /> Add period
            </Button>
          </form>
        </Card>
        <Card className="p-4 xl:col-span-3">
          {loadingSlots ? (
            <p className="py-14 text-center text-sm text-slate-500">Loading timetable…</p>
          ) : (
            <TimetableGrid slots={slots} onDelete={deleteSlot} onAdd={prefill} minPeriods={6} />
          )}
        </Card>
      </div>
    </div>
  );
}
