"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Building2,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Power,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { SwitchBranchButton } from "@/components/shared/switch-branch-button";
import { cn } from "@/lib/utils";

type Branch = {
  id: string;
  name: string;
  code: string;
  city: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  principalName: string | null;
  isActive: boolean;
  _count: { students: number; teachers: number; classes: number };
  users: { id: string; name: string; email: string }[];
};

type FormState = {
  name: string;
  code: string;
  city: string;
  address: string;
  phone: string;
  email: string;
  principalName: string;
  withAdmin: boolean;
  adminName: string;
  adminEmail: string;
  adminPassword: string;
};

const blank: FormState = {
  name: "",
  code: "",
  city: "",
  address: "",
  phone: "",
  email: "",
  principalName: "",
  withAdmin: true,
  adminName: "",
  adminEmail: "",
  adminPassword: "",
};

function firstError(err: unknown): string {
  if (typeof err === "string") return err;
  const e = err as { fieldErrors?: Record<string, string[]>; formErrors?: string[] } | undefined;
  const field = e?.fieldErrors && Object.values(e.fieldErrors).flat()[0];
  return field ?? e?.formErrors?.[0] ?? "Something went wrong";
}

export function BranchesManager({ initial, activeBranchId }: { initial: Branch[]; activeBranchId: string | null }) {
  const router = useRouter();
  const [branches, setBranches] = useState(initial);
  const [editing, setEditing] = useState<Branch | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(blank);
  const [saving, setSaving] = useState(false);

  const set = (patch: Partial<FormState>) => setForm((f) => ({ ...f, ...patch }));

  function openCreate() {
    setEditing(null);
    setForm(blank);
    setOpen(true);
  }

  function openEdit(b: Branch) {
    setEditing(b);
    setForm({
      ...blank,
      name: b.name,
      code: b.code,
      city: b.city ?? "",
      address: b.address ?? "",
      phone: b.phone ?? "",
      email: b.email ?? "",
      principalName: b.principalName ?? "",
      withAdmin: false,
    });
    setOpen(true);
  }

  async function save() {
    setSaving(true);
    const contact = {
      name: form.name,
      city: form.city,
      address: form.address,
      phone: form.phone,
      email: form.email,
      principalName: form.principalName,
    };
    const res = editing
      ? await fetch(`/api/branches/${editing.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(contact),
        })
      : await fetch("/api/branches", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...contact,
            code: form.code,
            admin: form.withAdmin
              ? { name: form.adminName, email: form.adminEmail, password: form.adminPassword }
              : undefined,
          }),
        });
    setSaving(false);

    const data = await res.json();
    if (!res.ok) {
      toast.error(firstError(data.error));
      return;
    }

    setBranches((list) =>
      editing ? list.map((b) => (b.id === data.branch.id ? data.branch : b)) : [...list, data.branch]
    );
    toast.success(editing ? "Branch updated" : `${data.branch.name} created`);
    setOpen(false);
    router.refresh();
  }

  async function toggleActive(b: Branch) {
    if (b.isActive && !confirm(`Deactivate ${b.name}? It will be hidden from the website and closed to new admissions.`)) {
      return;
    }
    const res = await fetch(`/api/branches/${b.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !b.isActive }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(firstError(data.error));
      return;
    }
    setBranches((list) => list.map((x) => (x.id === b.id ? data.branch : x)));
    toast.success(data.branch.isActive ? `${b.name} reactivated` : `${b.name} deactivated`);
    router.refresh();
  }

  const totals = branches.reduce(
    (t, b) => ({
      students: t.students + b._count.students,
      teachers: t.teachers + b._count.teachers,
      active: t.active + (b.isActive ? 1 : 0),
    }),
    { students: 0, teachers: 0, active: 0 }
  );

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900/80">
        <div className="flex flex-wrap gap-6 px-2">
          <Summary label="Active campuses" value={totals.active} />
          <Summary label="Students" value={totals.students} />
          <Summary label="Teachers" value={totals.teachers} />
        </div>
        <Button variant="gold" onClick={openCreate}>
          <Plus className="h-4 w-4" /> New branch
        </Button>
      </div>

      {branches.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900">
          <EmptyState
            icon={Building2}
            title="Add your first campus"
            description="Branches keep students, staff, fees and attendance separate while you see everything together."
            action={
              <Button onClick={openCreate}>
                <Plus className="h-4 w-4" /> New branch
              </Button>
            }
          />
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {branches.map((b) => (
            <article
              key={b.id}
              className={cn(
                "group relative flex flex-col overflow-hidden rounded-2xl border bg-white shadow-card transition hover:-translate-y-0.5 hover:shadow-card-hover dark:bg-slate-900/80",
                b.id === activeBranchId
                  ? "border-gold-400 ring-2 ring-gold-400/30"
                  : "border-slate-200/80 dark:border-slate-800",
                !b.isActive && "opacity-75"
              )}
            >
              <div className="hero-mesh relative px-5 pb-5 pt-4 text-white">
                <div className="flex items-start justify-between">
                  <span className="rounded-lg bg-white/10 px-2 py-0.5 text-[11px] font-bold tracking-wider text-gold-300 ring-1 ring-inset ring-white/10">
                    {b.code}
                  </span>
                  <Badge variant={b.isActive ? "paid" : "default"} className="ring-0">
                    {b.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <h3 className="mt-3 font-display text-xl font-bold">{b.name}</h3>
                <p className="mt-0.5 flex items-center gap-1 text-sm text-white/65">
                  <MapPin className="h-3.5 w-3.5" /> {b.city ?? "City not set"}
                </p>
              </div>

              <div className="grid grid-cols-3 divide-x divide-slate-100 border-b border-slate-100 dark:divide-slate-800 dark:border-slate-800">
                <Stat icon={Users} label="Students" value={b._count.students} />
                <Stat icon={GraduationCap} label="Teachers" value={b._count.teachers} />
                <Stat icon={Layers} label="Classes" value={b._count.classes} />
              </div>

              <dl className="flex-1 space-y-2 p-5 text-sm">
                <Row icon={UserRound} label="Principal" value={b.principalName} />
                <Row icon={Phone} label="Phone" value={b.phone} />
                <Row icon={Mail} label="Email" value={b.email} />
                <Row
                  icon={ShieldCheck}
                  label="Branch admin"
                  value={b.users.length ? b.users.map((u) => u.name).join(", ") : null}
                  hint={b.users[0]?.email}
                />
              </dl>

              <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-3 py-2 dark:border-slate-800">
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(b)}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => toggleActive(b)}>
                    <Power className="h-3.5 w-3.5" /> {b.isActive ? "Deactivate" : "Activate"}
                  </Button>
                </div>
                <SwitchBranchButton branchId={b.id} href="/admin/dashboard">
                  Open campus
                </SwitchBranchButton>
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[640px]">
          <DialogHeader>
            <DialogTitle>{editing ? `Edit ${editing.name}` : "New branch"}</DialogTitle>
            <p className="text-sm text-slate-500">
              {editing
                ? "Update the campus profile shown on receipts, report cards and the website."
                : "Add a campus. Students, staff, fees and attendance are kept separate per branch."}
            </p>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Branch name" required>
              <Input value={form.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. DHA Campus" />
            </Field>
            <Field label="Short code" required hint={editing ? "Codes cannot be changed" : "Shown on lists, e.g. DHA"}>
              <Input
                value={form.code}
                disabled={!!editing}
                onChange={(e) => set({ code: e.target.value.toUpperCase() })}
                placeholder="DHA"
                maxLength={12}
              />
            </Field>
            <Field label="City">
              <Input value={form.city} onChange={(e) => set({ city: e.target.value })} placeholder="Lahore" />
            </Field>
            <Field label="Principal">
              <Input value={form.principalName} onChange={(e) => set({ principalName: e.target.value })} />
            </Field>
            <Field label="Phone">
              <Input value={form.phone} onChange={(e) => set({ phone: e.target.value })} placeholder="+92 42 1234567" />
            </Field>
            <Field label="Email">
              <Input type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Address">
                <Input value={form.address} onChange={(e) => set({ address: e.target.value })} />
              </Field>
            </div>
          </div>

          {!editing && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/40">
              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={form.withAdmin}
                  onChange={(e) => set({ withAdmin: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 accent-brand-500"
                />
                <span>
                  <span className="block text-sm font-semibold text-slate-900 dark:text-white">Create a branch admin login</span>
                  <span className="block text-xs text-slate-500">They will manage this campus only.</span>
                </span>
              </label>
              {form.withAdmin && (
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <Field label="Full name" required>
                    <Input value={form.adminName} onChange={(e) => set({ adminName: e.target.value })} />
                  </Field>
                  <Field label="Email" required>
                    <Input type="email" value={form.adminEmail} onChange={(e) => set({ adminEmail: e.target.value })} />
                  </Field>
                  <Field label="Password" required hint="At least 8 characters">
                    <Input type="password" value={form.adminPassword} onChange={(e) => set({ adminPassword: e.target.value })} />
                  </Field>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save} loading={saving} disabled={!form.name || (!editing && !form.code)}>
              {editing ? "Save changes" : "Create branch"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function Summary({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="tabular font-display text-2xl font-bold text-slate-900 dark:text-white">{value.toLocaleString()}</p>
      <p className="text-xs font-medium text-slate-500">{label}</p>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: number }) {
  return (
    <div className="px-3 py-3 text-center">
      <Icon className="mx-auto h-4 w-4 text-slate-400" />
      <p className="tabular mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">{value}</p>
      <p className="text-[11px] text-slate-500">{label}</p>
    </div>
  );
}

function Row({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof Users;
  label: string;
  value: string | null;
  hint?: string;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
      <dt className="sr-only">{label}</dt>
      <dd className="min-w-0">
        <span className={cn("block truncate", value ? "text-slate-700 dark:text-slate-200" : "text-slate-400")}>
          {value ?? `No ${label.toLowerCase()}`}
        </span>
        {hint && <span className="block truncate text-xs text-slate-400">{hint}</span>}
      </dd>
    </div>
  );
}

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label required={required}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
