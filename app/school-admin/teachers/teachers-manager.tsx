"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

type Teacher = {
  id: string;
  qualification: string | null;
  subjects: string[];
  salary: number | null;
  user: { name: string; email: string; photo: string | null };
};

export function TeachersManager({ initial }: { initial: Teacher[] }) {
  const [teachers, setTeachers] = useState(initial);
  const [form, setForm] = useState({ name: "", email: "", qualification: "", subjects: "" });
  const [loading, setLoading] = useState(false);

  async function addTeacher() {
    if (!form.name || !form.email) return;
    setLoading(true);
    const res = await fetch("/api/teachers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        email: form.email,
        qualification: form.qualification,
        subjects: form.subjects.split(",").map((s) => s.trim()).filter(Boolean),
      }),
    });
    setLoading(false);
    if (res.ok) {
      const { teacher } = await res.json();
      setTeachers((t) => [teacher, ...t]);
      setForm({ name: "", email: "", qualification: "", subjects: "" });
      toast.success("Teacher added (default password: password123)");
    } else {
      const err = await res.json();
      toast.error(err.error ?? "Failed to add teacher");
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card>
        <CardHeader><CardTitle>Add Teacher</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label required>Name</Label>
            <Input className="mt-1.5" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <Label required>Email</Label>
            <Input type="email" className="mt-1.5" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <Label>Qualification</Label>
            <Input className="mt-1.5" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} />
          </div>
          <div>
            <Label>Subjects (comma-separated)</Label>
            <Input className="mt-1.5" placeholder="Math, Science" value={form.subjects} onChange={(e) => setForm({ ...form, subjects: e.target.value })} />
          </div>
          <Button className="w-full" onClick={addTeacher} loading={loading}>
            <Plus className="h-4 w-4" /> Add Teacher
          </Button>
        </CardContent>
      </Card>
      <div className="space-y-4 lg:col-span-2">
        {teachers.map((t) => (
          <Card key={t.id} hover>
            <CardContent className="flex items-center gap-4 py-4">
              <Avatar className="h-12 w-12">
                <AvatarImage src={t.user.photo ?? undefined} />
                <AvatarFallback name={t.user.name} />
              </Avatar>
              <div className="flex-1">
                <p className="font-semibold">{t.user.name}</p>
                <p className="text-sm text-gray-500">{t.user.email}</p>
                <p className="mt-1 text-xs text-gray-400">
                  {t.qualification} · {t.subjects.join(", ") || "No subjects"}
                </p>
              </div>
              {t.salary && (
                <p className="text-sm font-medium text-brand-500">Rs. {t.salary.toLocaleString()}/mo</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
