"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type School = {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  logo: string | null;
  plan: string;
};

export function SettingsForm({ school }: { school: School }) {
  const [form, setForm] = useState({
    name: school.name,
    address: school.address ?? "",
    phone: school.phone ?? "",
    email: school.email ?? "",
    logo: school.logo ?? "",
  });
  const [loading, setLoading] = useState(false);

  async function save() {
    setLoading(true);
    const res = await fetch("/api/school/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    if (res.ok) toast.success("Settings saved");
    else toast.error("Failed to save");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader><CardTitle>School Profile</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label required>School Name</Label>
            <Input className="mt-1.5" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <Label>Address</Label>
            <Input className="mt-1.5" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <div>
            <Label>Phone</Label>
            <Input className="mt-1.5" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <Label>Email</Label>
            <Input type="email" className="mt-1.5" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <Label>Logo URL</Label>
            <Input className="mt-1.5" value={form.logo} onChange={(e) => setForm({ ...form, logo: e.target.value })} />
          </div>
          <Button onClick={save} loading={loading}>Save Changes</Button>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Subscription</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600">Current plan</p>
          <p className="mt-1 font-display text-2xl font-bold capitalize text-brand-500">{school.plan}</p>
          <p className="mt-4 text-sm text-gray-600">
            Contact IlmTrack support to upgrade your plan.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
