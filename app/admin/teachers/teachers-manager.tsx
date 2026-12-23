"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { GraduationCap, KeyRound, Mail, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { BranchHint } from "@/components/shared/branch-hint";
import { formatCurrency } from "@/lib/utils";

export type Teacher = {
  id: string;
  qualification: string | null;
  subjects: string[];
  staff: { salary: number; designation: string } | null;
  user: { id: string; name: string; email: string; photo: string | null };
  branch: { name: string };
  sections: { id: string; name: string; class: { name: string } }[];
};

const empty = { name: "", email: "", phone: "", qualification: "", subjects: "", salary: "" };

export function TeachersManager({
  initial,
  canCreate,
  showBranch,
}: {
  initial: Teacher[];
  canCreate: boolean;
  showBranch: boolean;
}) {
  const [teachers, setTeachers] = useState(initial);
  const [form, setForm] = useState(empty);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState<{ email: string; password: string } | null>(null);
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return teachers;
    return teachers.filter(
      (t) =>
        t.user.name.toLowerCase().includes(term) ||
        t.user.email.toLowerCase().includes(term) ||
        t.subjects.some((s) => s.toLowerCase().includes(term))
    );
  }, [teachers, q]);

  async function addTeacher(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/teachers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        email: form.email,
        phone: form.phone || undefined,
        qualification: form.qualification || undefined,
        subjects: form.subjects.split(",").map((s) => s.trim()).filter(Boolean),
        salary: form.salary ? Number(form.salary) : undefined,
      }),
    });
    setLoading(false);
    const body = await res.json().catch(() => ({}));
    if (res.ok) {
      setTeachers((t) => [body.teacher, ...t]);
      setForm(empty);
      setOpen(false);
      if (body.temporaryPassword) setCreated({ email: body.teacher.user.email, password: body.temporaryPassword });
      toast.success(`${body.teacher.user.name} added`);
    } else {
      const message =
        typeof body.error === "string"
          ? body.error
          : (Object.values(body.error?.fieldErrors ?? {}).flat()[0] as string | undefined) ?? "Failed to add teacher";
      toast.error(message);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, email or subject"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:focus:ring-slate-800"
          />
        </div>
        {canCreate && (
          <Button variant="gold" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" /> Add teacher
          </Button>
        )}
      </div>

      {!canCreate && <BranchHint what="add teachers" />}

      {created && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
          <KeyRound className="h-5 w-5 shrink-0" />
          <p className="flex-1">
            Portal login created for <span className="font-semibold">{created.email}</span> with temporary password{" "}
            <code className="rounded bg-white/70 px-1.5 py-0.5 font-mono dark:bg-black/30">{created.password}</code>. Ask them to change it after
            first sign-in.
          </p>
          <Button size="sm" variant="ghost" onClick={() => setCreated(null)}>
            Dismiss
          </Button>
        </div>
      )}

      {teachers.length === 0 ? (
        <Card>
          <EmptyState icon={GraduationCap} title="No teachers yet" description="Add teachers to assign them as class teachers, build timetables and let them mark attendance." />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((t) => (
            <Card key={t.id} hover className="p-5">
              <div className="flex items-start gap-4">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={t.user.photo ?? undefined} />
                  <AvatarFallback name={t.user.name} />
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-900 dark:text-white">{t.user.name}</p>
                  <p className="truncate text-sm text-slate-500">{t.qualification || "Teacher"}</p>
                  {showBranch && <p className="text-xs font-semibold text-gold-700 dark:text-gold-300">{t.branch.name}</p>}
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {t.subjects.length === 0 ? (
                  <span className="text-xs text-slate-400">No subjects listed</span>
                ) : (
                  t.subjects.map((s) => (
                    <span key={s} className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700 dark:bg-slate-800 dark:text-brand-200">
                      {s}
                    </span>
                  ))
                )}
              </div>
              <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
                <p className="flex items-center gap-2 truncate text-slate-600 dark:text-slate-300">
                  <Mail className="h-4 w-4 shrink-0 text-slate-400" /> {t.user.email}
                </p>
                <p className="text-slate-600 dark:text-slate-300">
                  <span className="text-slate-400">Class teacher of: </span>
                  {t.sections.length ? t.sections.map((s) => `${s.class.name} ${s.name}`).join(", ") : "—"}
                </p>
                {t.staff && t.staff.salary > 0 && (
                  <p className="text-slate-600 dark:text-slate-300">
                    <span className="text-slate-400">Salary: </span>
                    <span className="tabular">{formatCurrency(t.staff.salary)}</span>/month
                  </p>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a teacher</DialogTitle>
            <p className="text-sm text-slate-500">They&apos;ll get a portal login with a temporary password you can share.</p>
          </DialogHeader>
          <form onSubmit={addTeacher} className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label required>Full name</Label>
              <Input className="mt-1.5" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <Label required>Email (login)</Label>
              <Input type="email" required className="mt-1.5" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <Label>Phone</Label>
              <Input className="mt-1.5" placeholder="0300 1234567" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <Label>Qualification</Label>
              <Input className="mt-1.5" placeholder="M.Sc Mathematics" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} />
            </div>
            <div>
              <Label>Monthly salary (Rs.)</Label>
              <Input type="number" min={0} className="mt-1.5" value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <Label>Subjects</Label>
              <Input className="mt-1.5" placeholder="Mathematics, Physics" value={form.subjects} onChange={(e) => setForm({ ...form, subjects: e.target.value })} />
              <p className="mt-1 text-xs text-slate-500">Separate with commas.</p>
            </div>
            <div className="flex justify-end gap-2 sm:col-span-2">
              <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={loading}>
                Add teacher
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
