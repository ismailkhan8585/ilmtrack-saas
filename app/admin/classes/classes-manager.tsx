"use client";

import { useState } from "react";
import { toast } from "sonner";
import { BookOpen, Layers3, Plus, School, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { BranchHint } from "@/components/shared/branch-hint";
import { apiErrorMessage } from "@/lib/api-error";

export type ClassData = {
  id: string;
  name: string;
  branchId: string;
  branch: { name: string };
  _count: { students: number; subjects: number };
  sections: {
    id: string;
    name: string;
    _count: { students: number };
    teacher: { user: { name: string } } | null;
  }[];
};

export type TeacherOption = { id: string; branchId: string; user: { name: string } };

export function ClassesManager({
  initial,
  teachers,
  canCreate,
  showBranch,
}: {
  initial: ClassData[];
  teachers: TeacherOption[];
  canCreate: boolean;
  showBranch: boolean;
}) {
  const [classes, setClasses] = useState(initial);
  const [newName, setNewName] = useState("");
  const [loading, setLoading] = useState(false);

  const totalStudents = classes.reduce((s, c) => s + c._count.students, 0);
  const totalSections = classes.reduce((s, c) => s + c.sections.length, 0);

  async function addClass(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    setLoading(true);
    const res = await fetch("/api/classes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName.trim() }),
    });
    setLoading(false);
    if (res.ok) {
      const { class: cls } = await res.json();
      setClasses((c) =>
        [...c, { ...cls, _count: { students: 0, subjects: 0 }, sections: [] }].sort((a, b) =>
          a.name.localeCompare(b.name, undefined, { numeric: true })
        )
      );
      setNewName("");
      toast.success(`${cls.name} created`);
    } else {
      toast.error(await apiErrorMessage(res, "Failed to create class"));
    }
  }

  function addSectionLocal(classId: string, section: ClassData["sections"][number]) {
    setClasses((all) =>
      all.map((c) => (c.id === classId ? { ...c, sections: [...c.sections, section].sort((a, b) => a.name.localeCompare(b.name)) } : c))
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
        {canCreate ? (
          <form onSubmit={addClass} className="flex gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-slate-900/80">
            <Input placeholder="New class name, e.g. Class 6 or Grade 9" value={newName} onChange={(e) => setNewName(e.target.value)} />
            <Button type="submit" loading={loading}>
              <Plus className="h-4 w-4" /> Add class
            </Button>
          </form>
        ) : (
          <BranchHint what="add classes" />
        )}
        <div className="flex gap-6 rounded-2xl border border-slate-200/80 bg-white px-6 py-4 text-sm dark:border-slate-800 dark:bg-slate-900/80">
          <Stat label="Classes" value={classes.length} />
          <Stat label="Sections" value={totalSections} />
          <Stat label="Students" value={totalStudents} />
        </div>
      </div>

      {classes.length === 0 ? (
        <Card>
          <EmptyState icon={School} title="No classes yet" description="Add your first class above, then split it into sections like A, B or Blue, Green." />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {classes.map((cls) => (
            <ClassCard
              key={cls.id}
              cls={cls}
              showBranch={showBranch}
              teachers={teachers.filter((t) => t.branchId === cls.branchId)}
              onSectionAdded={(s) => addSectionLocal(cls.id, s)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="tabular font-display text-xl font-bold text-slate-900 dark:text-white">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}

function ClassCard({
  cls,
  showBranch,
  teachers,
  onSectionAdded,
}: {
  cls: ClassData;
  showBranch: boolean;
  teachers: TeacherOption[];
  onSectionAdded: (s: ClassData["sections"][number]) => void;
}) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [busy, setBusy] = useState(false);

  async function addSection(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    const res = await fetch("/api/sections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim(), classId: cls.id, teacherId: teacherId || undefined }),
    });
    setBusy(false);
    if (res.ok) {
      const { section } = await res.json();
      const teacher = teachers.find((t) => t.id === teacherId);
      onSectionAdded({ ...section, teacher: teacher ? { user: teacher.user } : null });
      setName("");
      setTeacherId("");
      setAdding(false);
      toast.success(`Section ${section.name} added`);
    } else {
      toast.error(await apiErrorMessage(res, "Failed to add section"));
    }
  }

  return (
    <Card hover className="flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-semibold">{cls.name}</h3>
          {showBranch && <p className="text-xs font-semibold text-gold-700 dark:text-gold-300">{cls.branch.name}</p>}
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-slate-800 dark:text-brand-200">
          <Layers3 className="h-5 w-5" />
        </span>
      </div>
      <div className="mt-3 flex gap-4 text-sm text-slate-500">
        <span className="flex items-center gap-1.5">
          <Users className="h-4 w-4" /> <span className="tabular">{cls._count.students}</span> students
        </span>
        <span className="flex items-center gap-1.5">
          <BookOpen className="h-4 w-4" /> <span className="tabular">{cls._count.subjects}</span> subjects
        </span>
      </div>

      <ul className="mt-4 flex-1 space-y-1.5">
        {cls.sections.length === 0 && <li className="text-sm text-slate-400">No sections yet</li>}
        {cls.sections.map((s) => (
          <li key={s.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm dark:bg-slate-800/60">
            <span className="font-semibold">Section {s.name}</span>
            <span className="truncate pl-3 text-xs text-slate-500">
              {s.teacher?.user.name ?? "No class teacher"} · <span className="tabular">{s._count.students}</span>
            </span>
          </li>
        ))}
      </ul>

      {adding ? (
        <form onSubmit={addSection} className="mt-4 space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
          <Input placeholder="Section name, e.g. A" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
          <select
            value={teacherId}
            onChange={(e) => setTeacherId(e.target.value)}
            className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm dark:border-gray-600 dark:bg-slate-900"
          >
            <option value="">Class teacher (optional)</option>
            {teachers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.user.name}
              </option>
            ))}
          </select>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setAdding(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={busy}>
              Add section
            </Button>
          </div>
        </form>
      ) : (
        <Button variant="soft" size="sm" className="mt-4 self-start" onClick={() => setAdding(true)}>
          <Plus className="h-4 w-4" /> Add section
        </Button>
      )}
    </Card>
  );
}
