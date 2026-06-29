"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { calculateGrade } from "@/lib/utils";

type ClassItem = { id: string; name: string };
type ExamItem = { id: string; name: string; classId: string };
type SubjectItem = { id: string; name: string };
type StudentItem = { id: string; name: string; studentId: string };

type MarkRow = {
  studentId: string;
  name: string;
  studentIdLabel: string;
  marksObtained: number;
  totalMarks: number;
};

export function ResultEntry({
  classes,
  subjects,
}: {
  classes: ClassItem[];
  subjects: SubjectItem[];
}) {
  const [classId, setClassId] = useState("");
  const [examId, setExamId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [rows, setRows] = useState<MarkRow[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!classId) return;
    fetch(`/api/exams?classId=${classId}`)
      .then((r) => r.json())
      .then((d) => setExams(d.exams ?? []));
  }, [classId]);

  useEffect(() => {
    if (!classId) return;
    fetch(`/api/students?limit=50`)
      .then((r) => r.json())
      .then((d) => {
        const students = (d.students ?? []) as StudentItem[];
        setRows(
          students.map((s) => ({
            studentId: s.id,
            name: s.name,
            studentIdLabel: s.studentId,
            marksObtained: 0,
            totalMarks: 100,
          }))
        );
      });
  }, [classId]);

  function updateMark(index: number, field: "marksObtained" | "totalMarks", value: number) {
    setRows((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  }

  async function saveAll() {
    if (!examId || !subjectId) {
      toast.error("Select exam and subject");
      return;
    }
    setSaving(true);
    const res = await fetch("/api/results", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        examId,
        subjectId,
        entries: rows.map((r) => ({
          studentId: r.studentId,
          marksObtained: r.marksObtained,
          totalMarks: r.totalMarks,
        })),
      }),
    });
    setSaving(false);
    if (res.ok) toast.success("Results saved");
    else toast.error("Failed to save results");
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Select Exam & Subject</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div>
            <Select value={classId} onValueChange={setClassId}>
              <SelectTrigger><SelectValue placeholder="Class" /></SelectTrigger>
              <SelectContent>
                {classes.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Select value={examId} onValueChange={setExamId} disabled={!classId}>
              <SelectTrigger><SelectValue placeholder="Exam" /></SelectTrigger>
              <SelectContent>
                {exams.map((e) => (
                  <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Select value={subjectId} onValueChange={setSubjectId}>
              <SelectTrigger><SelectValue placeholder="Subject" /></SelectTrigger>
              <SelectContent>
                {subjects.map((s) => (
                  <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {rows.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Marks Entry</CardTitle>
            <Button onClick={saveAll} loading={saving}>Save All</Button>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-100 text-left text-gray-800">
                  <th className="px-4 py-2">Student</th>
                  <th className="px-4 py-2 w-28">Obtained</th>
                  <th className="px-4 py-2 w-28">Total</th>
                  <th className="px-4 py-2 w-20">Grade</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => {
                  const pct =
                    row.totalMarks > 0 ? (row.marksObtained / row.totalMarks) * 100 : 0;
                  return (
                    <tr key={row.studentId} className="border-b hover:bg-blue-50/30">
                      <td className="px-4 py-2">
                        <p className="font-medium">{row.name}</p>
                        <p className="text-xs text-gray-600">{row.studentIdLabel}</p>
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="number"
                          className="w-full rounded border border-gray-300 bg-white px-2 py-1 text-gray-950 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
                          value={row.marksObtained}
                          onChange={(e) =>
                            updateMark(i, "marksObtained", Number(e.target.value))
                          }
                        />
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="number"
                          className="w-full rounded border border-gray-300 bg-white px-2 py-1 text-gray-950 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
                          value={row.totalMarks}
                          onChange={(e) =>
                            updateMark(i, "totalMarks", Number(e.target.value))
                          }
                        />
                      </td>
                      <td className="px-4 py-2 font-semibold text-brand-500">
                        {calculateGrade(pct)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
