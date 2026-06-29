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
import { formatCurrency } from "@/lib/utils";

type Structure = {
  id: string;
  type: string;
  amount: number;
  class: { name: string };
};

export function FeeStructureManager({
  initial,
  classes,
}: {
  initial: Structure[];
  classes: { id: string; name: string }[];
}) {
  const [structures, setStructures] = useState(initial);
  const [form, setForm] = useState({ classId: "", type: "Tuition", amount: 5000 });
  const [genMonth, setGenMonth] = useState(new Date().getMonth() + 1);
  const [genYear, setGenYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(false);

  async function add() {
    if (!form.classId || !form.type) return;
    setLoading(true);
    const res = await fetch("/api/fee-structure", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    if (res.ok) {
      const { structure } = await res.json();
      setStructures((s) => [...s, structure]);
      toast.success("Fee structure added");
    } else toast.error("Failed");
  }

  async function remove(id: string) {
    await fetch(`/api/fee-structure?id=${id}`, { method: "DELETE" });
    setStructures((s) => s.filter((x) => x.id !== id));
  }

  async function generateFees() {
    setLoading(true);
    const res = await fetch("/api/fees/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ month: genMonth, year: genYear }),
    });
    setLoading(false);
    if (res.ok) {
      const data = await res.json();
      toast.success(`Generated ${data.created} fee records`);
    } else toast.error("Generation failed");
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Add Fee Type</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Class</Label>
              <Select value={form.classId} onValueChange={(v) => setForm({ ...form, classId: v })}>
                <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select class" /></SelectTrigger>
                <SelectContent>
                  {classes.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Fee Type</Label>
              <Input className="mt-1.5" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} />
            </div>
            <div>
              <Label>Amount (PKR)</Label>
              <Input type="number" className="mt-1.5" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
            </div>
            <Button className="w-full" onClick={add} loading={loading}>Save Structure</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Generate Monthly Fees</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-600">
              Creates unpaid fee records for all active students based on fee structure.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Month</Label>
                <Input type="number" min={1} max={12} className="mt-1.5" value={genMonth} onChange={(e) => setGenMonth(Number(e.target.value))} />
              </div>
              <div>
                <Label>Year</Label>
                <Input type="number" className="mt-1.5" value={genYear} onChange={(e) => setGenYear(Number(e.target.value))} />
              </div>
            </div>
            <Button variant="gold" className="w-full" onClick={generateFees} loading={loading}>
              Generate Fees
            </Button>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader><CardTitle>Fee Structures</CardTitle></CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left font-semibold text-gray-700">
                <th className="pb-2">Class</th>
                <th className="pb-2">Type</th>
                <th className="pb-2">Amount</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {structures.map((s) => (
                <tr key={s.id} className="border-b">
                  <td className="py-3">{s.class.name}</td>
                  <td>{s.type}</td>
                  <td className="font-medium">{formatCurrency(s.amount)}</td>
                  <td className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => remove(s.id)}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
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
