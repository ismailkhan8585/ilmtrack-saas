"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Building2, Landmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { apiErrorMessage } from "@/lib/api-error";

type School = {
  name: string;
  tagline: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  logo: string | null;
};

type Branch = {
  id: string;
  name: string;
  code: string;
  city: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  principalName: string | null;
};

function Section({ icon: Icon, title, description, children }: { icon: typeof Landmark; title: string; description: string; children: React.ReactNode }) {
  return (
    <Card>
      <div className="mb-6 flex items-start gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-slate-800 dark:text-brand-200">
          <Icon className="h-5 w-5" />
        </span>
        <div>
          <h2 className="font-display text-lg font-semibold">{title}</h2>
          <p className="text-sm text-slate-500">{description}</p>
        </div>
      </div>
      {children}
    </Card>
  );
}

function Field({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <Label>{label}</Label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

export function InstitutionForm({ school }: { school: School }) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: school.name,
    tagline: school.tagline ?? "",
    address: school.address ?? "",
    phone: school.phone ?? "",
    email: school.email ?? "",
    website: school.website ?? "",
    logo: school.logo ?? "",
  });
  const [loading, setLoading] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/school/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    if (res.ok) {
      toast.success("Institution profile saved");
      router.refresh();
    } else toast.error(await apiErrorMessage(res, "Failed to save"));
  }

  return (
    <Section icon={Landmark} title="Institution profile" description="Shown on the public website, receipts and report cards across all campuses.">
      <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
        <Field label="School name" wide>
          <Input required value={form.name} onChange={set("name")} />
        </Field>
        <Field label="Tagline" wide>
          <Input maxLength={140} placeholder="e.g. Nurturing minds since 1998" value={form.tagline} onChange={set("tagline")} />
        </Field>
        <Field label="Head office address" wide>
          <Input value={form.address} onChange={set("address")} />
        </Field>
        <Field label="Main phone">
          <Input value={form.phone} onChange={set("phone")} />
        </Field>
        <Field label="Email">
          <Input type="email" value={form.email} onChange={set("email")} />
        </Field>
        <Field label="Website">
          <Input type="url" placeholder="https://" value={form.website} onChange={set("website")} />
        </Field>
        <Field label="Logo URL">
          <Input type="url" placeholder="https://" value={form.logo} onChange={set("logo")} />
        </Field>
        <div className="sm:col-span-2">
          <Button type="submit" loading={loading}>
            Save profile
          </Button>
        </div>
      </form>
    </Section>
  );
}

export function BranchContactForm({ branch }: { branch: Branch }) {
  const router = useRouter();
  const [form, setForm] = useState({
    principalName: branch.principalName ?? "",
    city: branch.city ?? "",
    address: branch.address ?? "",
    phone: branch.phone ?? "",
    email: branch.email ?? "",
  });
  const [loading, setLoading] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch(`/api/branches/${branch.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    if (res.ok) {
      toast.success("Campus details saved");
      router.refresh();
    } else toast.error(await apiErrorMessage(res, "Failed to save"));
  }

  return (
    <Section icon={Building2} title={`${branch.name} campus`} description={`Code ${branch.code}. Printed on this campus's fee receipts and report cards.`}>
      <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
        <Field label="Principal / campus head">
          <Input value={form.principalName} onChange={set("principalName")} />
        </Field>
        <Field label="City">
          <Input value={form.city} onChange={set("city")} />
        </Field>
        <Field label="Address" wide>
          <Input value={form.address} onChange={set("address")} />
        </Field>
        <Field label="Phone">
          <Input value={form.phone} onChange={set("phone")} />
        </Field>
        <Field label="Email">
          <Input type="email" value={form.email} onChange={set("email")} />
        </Field>
        <div className="sm:col-span-2">
          <Button type="submit" loading={loading}>
            Save campus details
          </Button>
        </div>
      </form>
    </Section>
  );
}
