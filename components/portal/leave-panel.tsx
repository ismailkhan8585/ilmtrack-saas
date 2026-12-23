"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plane, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { apiErrorMessage, selectClassName } from "@/lib/api-error";
import { cn, formatDate, toDateInputValue } from "@/lib/utils";

type Leave = {
  id: string;
  fromDate: string;
  toDate: string;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  reviewNote: string | null;
  student: { name: string } | null;
};

const STATUS = {
  PENDING: { label: "Waiting for approval", className: "bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300" },
  APPROVED: { label: "Approved", className: "bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300" },
  REJECTED: { label: "Not approved", className: "bg-red-50 text-red-800 dark:bg-red-500/10 dark:text-red-300" },
};

/** Apply for leave (for a child, or for yourself as a teacher) and track it. */
export function LeavePanel({ childOptions }: { childOptions?: { id: string; name: string }[] }) {
  const today = toDateInputValue();
  const [form, setForm] = useState({ studentId: childOptions?.[0]?.id ?? "", fromDate: today, toDate: today, reason: "" });
  const [reload, setReload] = useState(0);
  const [data, setData] = useState<{ key: number; leaves: Leave[] } | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/portal/leave")
      .then((r) => r.json())
      .then((d) => !cancelled && setData({ key: reload, leaves: d.leaves ?? [] }));
    return () => {
      cancelled = true;
    };
  }, [reload]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    const res = await fetch("/api/portal/leave", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, studentId: childOptions ? form.studentId : undefined }),
    });
    setSending(false);
    if (!res.ok) return toast.error(await apiErrorMessage(res, "Could not send the application"));
    toast.success("Leave application sent to the campus office");
    setForm((f) => ({ ...f, reason: "" }));
    setReload((n) => n + 1);
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-5">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>New application</CardTitle>
        </CardHeader>
        <form onSubmit={submit} className="space-y-4">
          {childOptions && (
            <div>
              <Label required>Child</Label>
              <select className={cn(selectClassName, "mt-1.5")} value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} required>
                {childOptions.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label required>From</Label>
              <Input className="mt-1.5" type="date" value={form.fromDate} onChange={(e) => setForm({ ...form, fromDate: e.target.value })} required />
            </div>
            <div>
              <Label required>To</Label>
              <Input className="mt-1.5" type="date" min={form.fromDate} value={form.toDate} onChange={(e) => setForm({ ...form, toDate: e.target.value })} required />
            </div>
          </div>
          <div>
            <Label required>Reason</Label>
            <textarea
              rows={3}
              required
              minLength={5}
              className="mt-1.5 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-gray-600 dark:bg-slate-900"
              placeholder="e.g. Fever, doctor advised two days' rest"
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
            />
          </div>
          <Button type="submit" className="w-full" loading={sending}>
            <Send className="h-4 w-4" /> Send application
          </Button>
        </form>
      </Card>

      <Card className="overflow-hidden p-0 lg:col-span-3">
        <CardHeader className="px-6 pt-6">
          <CardTitle>My applications</CardTitle>
        </CardHeader>
        {data?.key !== reload && !data ? (
          <div className="space-y-2 p-6">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        ) : !data || data.leaves.length === 0 ? (
          <EmptyState icon={Plane} title="No applications yet" description="Applications you send appear here with their status." />
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.leaves.map((l) => (
              <li key={l.id} className="px-6 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium">
                    {l.student ? `${l.student.name} · ` : ""}
                    {formatDate(l.fromDate)}
                    {l.toDate !== l.fromDate ? ` – ${formatDate(l.toDate)}` : ""}
                  </p>
                  <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", STATUS[l.status].className)}>{STATUS[l.status].label}</span>
                </div>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{l.reason}</p>
                {l.reviewNote && <p className="mt-1 text-xs text-slate-500">Office note: {l.reviewNote}</p>}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
