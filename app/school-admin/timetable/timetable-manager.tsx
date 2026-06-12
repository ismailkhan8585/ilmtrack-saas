"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TimetableGrid, type TimetableSlot } from "@/components/timetable/timetable-grid";

export function TimetableManager({
  classes,
  subjects: initialSubjects,
  teachers,
}: {
  classes: { id: string; name: string }[];
  subjects: { id: string; name: string }[];
  teachers: { id: string; user: { name: string } }[];
}) {
  const [classId, setClassId] = useState(classes[0]?.id ?? "");
  const [slots, setSlots] = useState<TimetableSlot[]>([]);
  const [subjects, setSubjects] = useState(initialSubjects);
  const [form, setForm] = useState({
    day: "0",
    period: "1",
    startTime: "08:00",
    endTime: "08:45",
    subjectId: "",
    teacherId: "",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!classId) return;
    fetch(`/api/timetable?classId=${classId}`)
      .then((r) => r.json())
      .then((d) => setSlots(d.slots ?? []));
    fetch(`/api/subjects?classId=${classId}`)
      .then((r) => r.json())
      .then((d) => setSubjects(d.subjects ?? []));
  }, [classId]);

  async function addSlot() {
    if (!classId || !form.subjectId) return;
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
      toast.success("Slot added");
    } else toast.error("Failed");
  }

  async function deleteSlot(id: string) {
    await fetch(`/api/timetable?id=${id}`, { method: "DELETE" });
    setSlots((s) => s.filter((x) => x.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <Label>Class</Label>
          <Select value={classId} onValueChange={setClassId}>
            <SelectTrigger className="mt-1.5 w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {classes.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <Card className="lg:col-span-1">
          <CardHeader><CardTitle>Add Period</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label>Day</Label>
              <Select value={form.day} onValueChange={(v) => setForm({ ...form, day: v })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Mon", "Tue", "Wed", "Thu", "Fri"].map((d, i) => (
                    <SelectItem key={d} value={String(i)}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Period #</Label>
              <Input type="number" min={1} className="mt-1" value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label>Start</Label>
                <Input type="time" className="mt-1" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
              </div>
              <div>
                <Label>End</Label>
                <Input type="time" className="mt-1" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
              </div>
            </div>
            <div>
              <Label>Subject</Label>
              <Select value={form.subjectId} onValueChange={(v) => setForm({ ...form, subjectId: v })}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Subject" /></SelectTrigger>
                <SelectContent>
                  {subjects.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Teacher</Label>
              <Select value={form.teacherId} onValueChange={(v) => setForm({ ...form, teacherId: v })}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Optional" /></SelectTrigger>
                <SelectContent>
                  {teachers.map((t) => (
                    <SelectItem key={t.id} value={t.id}>{t.user.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button className="w-full" onClick={addSlot} loading={loading}>Add Slot</Button>
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader><CardTitle>Weekly Timetable</CardTitle></CardHeader>
          <CardContent>
            <TimetableGrid slots={slots} onDelete={deleteSlot} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
