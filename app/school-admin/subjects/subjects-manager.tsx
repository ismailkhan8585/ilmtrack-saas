"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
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

type Subject = { id: string; name: string; class: { name: string } | null };
type ClassItem = { id: string; name: string };

export function SubjectsManager({
  initial,
  classes,
}: {
  initial: Subject[];
  classes: ClassItem[];
}) {
  const [subjects, setSubjects] = useState(initial);
  const [name, setName] = useState("");
  const [classId, setClassId] = useState("");
  const [loading, setLoading] = useState(false);

  async function add() {
    if (!name) return;
    setLoading(true);
    const res = await fetch("/api/subjects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, classId: classId || undefined }),
    });
    setLoading(false);
    if (res.ok) {
      const { subject } = await res.json();
      setSubjects((s) => [...s, subject]);
      setName("");
      toast.success("Subject added");
    } else toast.error("Failed");
  }

  async function remove(id: string) {
    const res = await fetch(`/api/subjects?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setSubjects((s) => s.filter((x) => x.id !== id));
      toast.success("Deleted");
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card>
        <CardHeader><CardTitle>Add Subject</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label required>Name</Label>
            <Input className="mt-1.5" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <Label>Class (optional)</Label>
            <Select value={classId || "none"} onValueChange={(v) => setClassId(v === "none" ? "" : v)}>
              <SelectTrigger className="mt-1.5"><SelectValue placeholder="All classes" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">All / General</SelectItem>
                {classes.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button className="w-full" onClick={add} loading={loading}>Add Subject</Button>
        </CardContent>
      </Card>
      <Card className="lg:col-span-2">
        <CardHeader><CardTitle>Subjects ({subjects.length})</CardTitle></CardHeader>
        <CardContent>
          <div className="divide-y">
            {subjects.map((s) => (
              <div key={s.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium">{s.name}</p>
                  <p className="text-xs text-gray-600">{s.class?.name ?? "General"}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => remove(s.id)}>
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
