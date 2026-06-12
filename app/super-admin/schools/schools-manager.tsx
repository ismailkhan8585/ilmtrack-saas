"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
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

type School = {
  id: string;
  name: string;
  plan: string;
  address: string | null;
  phone: string | null;
  _count: { students: number; users: number; teachers: number };
};

export function SchoolsManager({ initial }: { initial: School[] }) {
  const [schools, setSchools] = useState(initial);
  const [form, setForm] = useState({
    name: "",
    plan: "BASIC",
    adminEmail: "",
    adminName: "School Admin",
  });
  const [loading, setLoading] = useState(false);

  async function createSchool() {
    if (!form.name || !form.adminEmail) return;
    setLoading(true);
    const res = await fetch("/api/schools", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    if (res.ok) {
      const { school } = await res.json();
      setSchools((s) => [
        { ...school, _count: { students: 0, users: 1, teachers: 0 } },
        ...s,
      ]);
      setForm({ name: "", plan: "BASIC", adminEmail: "", adminName: "School Admin" });
      toast.success("School created");
    } else toast.error("Failed");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card>
        <CardHeader><CardTitle>Register School</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label required>School Name</Label>
            <Input className="mt-1.5" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <Label>Plan</Label>
            <Select value={form.plan} onValueChange={(v) => setForm({ ...form, plan: v })}>
              <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="BASIC">Basic</SelectItem>
                <SelectItem value="STANDARD">Standard</SelectItem>
                <SelectItem value="PREMIUM">Premium</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label required>Admin Email</Label>
            <Input type="email" className="mt-1.5" value={form.adminEmail} onChange={(e) => setForm({ ...form, adminEmail: e.target.value })} />
          </div>
          <Button className="w-full" onClick={createSchool} loading={loading}>
            Create School
          </Button>
        </CardContent>
      </Card>
      <div className="space-y-4 lg:col-span-2">
        {schools.map((school) => (
          <Card key={school.id} hover>
            <CardContent className="flex items-center justify-between py-4">
              <div>
                <p className="font-semibold">{school.name}</p>
                <p className="text-sm text-gray-500">{school.address ?? "—"}</p>
                <p className="mt-1 text-xs text-gray-400">
                  {school._count.students} students · {school._count.teachers} teachers
                </p>
              </div>
              <Badge variant="gold">{school.plan}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
