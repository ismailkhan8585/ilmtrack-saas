"use client";

import { useState } from "react";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";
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

type Exam = {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  class: { name: string };
};

export function ExamsManager({
  initial,
  classes,
}: {
  initial: Exam[];
  classes: { id: string; name: string }[];
}) {
  const [exams, setExams] = useState(initial);
  const [form, setForm] = useState({
    name: "",
    classId: "",
    startDate: "",
    endDate: "",
  });
  const [loading, setLoading] = useState(false);

  async function createExam() {
    if (!form.name || !form.classId || !form.startDate || !form.endDate) {
      toast.error("Fill all fields");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/exams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    if (res.ok) {
      const { exam } = await res.json();
      setExams((e) => [
        {
          id: exam.id,
          name: exam.name,
          startDate: exam.startDate,
          endDate: exam.endDate,
          class: exam.class,
        },
        ...e,
      ]);
      setForm({ name: "", classId: "", startDate: "", endDate: "" });
      toast.success("Exam created");
    } else {
      toast.error("Failed to create exam");
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle>Create Exam</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Exam Name</Label>
            <Input
              className="mt-1.5"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div>
            <Label>Class</Label>
            <Select value={form.classId} onValueChange={(v) => setForm({ ...form, classId: v })}>
              <SelectTrigger className="mt-1.5">
                <SelectValue placeholder="Select class" />
              </SelectTrigger>
              <SelectContent>
                {classes.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Start Date</Label>
            <Input
              type="date"
              className="mt-1.5"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
          </div>
          <div>
            <Label>End Date</Label>
            <Input
              type="date"
              className="mt-1.5"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            />
          </div>
          <Button className="w-full" onClick={createExam} loading={loading}>
            Create Exam
          </Button>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>All Exams</CardTitle>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left font-semibold text-gray-700">
                <th className="pb-2">Name</th>
                <th className="pb-2">Class</th>
                <th className="pb-2">Dates</th>
              </tr>
            </thead>
            <tbody>
              {exams.map((exam) => (
                <tr key={exam.id} className="border-b">
                  <td className="py-3 font-medium">{exam.name}</td>
                  <td>{exam.class.name}</td>
                  <td className="text-gray-600">
                    {formatDate(exam.startDate)} — {formatDate(exam.endDate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
