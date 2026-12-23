"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { BookOpen, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { apiErrorMessage, selectClassName } from "@/lib/api-error";
import type { ClassOption } from "@/lib/class-options";

export type Subject = { id: string; name: string; classId: string | null; class: { name: string } | null; branch: { name: string } };

export function SubjectsManager({
  initial,
  classes,
  hasBranch,
  showBranch,
}: {
  initial: Subject[];
  classes: ClassOption[];
  hasBranch: boolean;
  showBranch: boolean;
}) {
  const [subjects, setSubjects] = useState(initial);
  const [name, setName] = useState("");
  const [classId, setClassId] = useState("");
  const [loading, setLoading] = useState(false);

  // Group subjects: general first, then by class.
  const groups = useMemo(() => {
    const map = new Map<string, { title: string; items: Subject[] }>();
    for (const s of subjects) {
      const key = s.classId ?? `general:${s.branch.name}`;
      const title = s.class
        ? s.class.name + (showBranch ? ` · ${s.branch.name}` : "")
        : "General (all classes)" + (showBranch ? ` · ${s.branch.name}` : "");
      const g = map.get(key) ?? { title, items: [] };
      g.items.push(s);
      map.set(key, g);
    }
    return [...map.entries()]
      .sort(([a, x], [b, y]) => (a.startsWith("general") === b.startsWith("general") ? x.title.localeCompare(y.title, undefined, { numeric: true }) : a.startsWith("general") ? -1 : 1))
      .map(([, g]) => g);
  }, [subjects, showBranch]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    if (!classId && !hasBranch) {
      toast.error("Choose a class, or switch to a campus to add a general subject.");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/subjects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim(), classId: classId || undefined }),
    });
    setLoading(false);
    if (res.ok) {
      const { subject } = await res.json();
      setSubjects((s) => [...s, subject]);
      setName("");
      toast.success(`${subject.name} added`);
    } else toast.error(await apiErrorMessage(res, "Failed to add subject"));
  }

  async function remove(s: Subject) {
    if (!confirm(`Delete ${s.name}? Its results and timetable slots will also be removed.`)) return;
    const res = await fetch(`/api/subjects?id=${s.id}`, { method: "DELETE" });
    if (res.ok) {
      setSubjects((all) => all.filter((x) => x.id !== s.id));
      toast.success("Subject deleted");
    } else toast.error(await apiErrorMessage(res, "Failed to delete"));
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-3">
      <Card className="lg:sticky lg:top-24">
        <CardHeader>
          <CardTitle>Add subject</CardTitle>
        </CardHeader>
        <form onSubmit={add} className="space-y-4">
          <div>
            <Label required>Subject name</Label>
            <Input className="mt-1.5" placeholder="e.g. Mathematics" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <Label>Class</Label>
            <select className={`mt-1.5 ${selectClassName}`} value={classId} onChange={(e) => setClassId(e.target.value)}>
              <option value="">{hasBranch ? "General — every class" : "Select a class"}</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <Button type="submit" className="w-full" loading={loading}>
            <Plus className="h-4 w-4" /> Add subject
          </Button>
        </form>
      </Card>

      <div className="space-y-4 lg:col-span-2">
        {groups.length === 0 ? (
          <Card>
            <EmptyState icon={BookOpen} title="No subjects yet" description="Add subjects so you can build timetables and enter exam results." />
          </Card>
        ) : (
          groups.map((g) => (
            <Card key={g.title} className="p-5">
              <h3 className="mb-3 text-sm font-semibold text-slate-500">
                {g.title} <span className="tabular text-slate-400">· {g.items.length}</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {g.items.map((s) => (
                  <span
                    key={s.id}
                    className="group inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-3 pr-1.5 text-sm font-medium dark:border-slate-700 dark:bg-slate-800/60"
                  >
                    {s.name}
                    <button
                      type="button"
                      onClick={() => remove(s)}
                      aria-label={`Delete ${s.name}`}
                      className="rounded-lg p-1 text-slate-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
