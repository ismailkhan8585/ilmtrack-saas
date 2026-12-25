"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { CheckCheck, IdCard, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { apiErrorMessage } from "@/lib/api-error";
import { cn, toDateInputValue } from "@/lib/utils";

type Status = "PRESENT" | "ABSENT" | "LATE" | "LEAVE";
type StaffRow = {
  id: string;
  name: string;
  designation: string;
  department: string | null;
  record: { status: Status; checkIn: string | null; checkOut: string | null } | null;
};
type Mark = { status: Status; checkIn: string; checkOut: string };

const STATUSES: { value: Status; label: string; className: string }[] = [
  { value: "PRESENT", label: "Present", className: "data-[on=true]:bg-emerald-600 data-[on=true]:text-white" },
  { value: "LATE", label: "Late", className: "data-[on=true]:bg-amber-500 data-[on=true]:text-white" },
  { value: "ABSENT", label: "Absent", className: "data-[on=true]:bg-red-600 data-[on=true]:text-white" },
  { value: "LEAVE", label: "Leave", className: "data-[on=true]:bg-indigo-600 data-[on=true]:text-white" },
];

export function StaffAttendance() {
  const [date, setDate] = useState(toDateInputValue());
  const [loaded, setLoaded] = useState<{ date: string; staff: StaffRow[] } | null>(null);
  const [marks, setMarks] = useState<Record<string, Mark>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/staff-attendance?date=${date}`)
      .then((r) => r.json())
      .then((d: { staff?: StaffRow[] }) => {
        if (cancelled) return;
        const staff = d.staff ?? [];
        setLoaded({ date, staff });
        setMarks(
          Object.fromEntries(
            staff.map((s) => [
              s.id,
              { status: s.record?.status ?? "PRESENT", checkIn: s.record?.checkIn ?? "", checkOut: s.record?.checkOut ?? "" },
            ])
          )
        );
      });
    return () => {
      cancelled = true;
    };
  }, [date]);

  const loading = loaded?.date !== date;
  const staff = useMemo(() => loaded?.staff ?? [], [loaded]);
  const saved = staff.some((s) => s.record);
  const counts = useMemo(() => {
    const c: Record<Status, number> = { PRESENT: 0, LATE: 0, ABSENT: 0, LEAVE: 0 };
    for (const s of staff) c[marks[s.id]?.status ?? "PRESENT"]++;
    return c;
  }, [staff, marks]);

  const set = (id: string, patch: Partial<Mark>) => setMarks((m) => ({ ...m, [id]: { ...m[id], ...patch } }));

  async function save() {
    setSaving(true);
    const res = await fetch("/api/staff-attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, records: staff.map((s) => ({ staffId: s.id, ...marks[s.id] })) }),
    });
    setSaving(false);
    if (!res.ok) return toast.error(await apiErrorMessage(res, "Could not save attendance"));
    toast.success(`Staff attendance saved for ${staff.length} people`);
    setLoaded((l) => l && { ...l, staff: l.staff.map((s) => ({ ...s, record: { ...marks[s.id], checkIn: marks[s.id].checkIn || null, checkOut: marks[s.id].checkOut || null } })) });
  }

  return (
    <div className="space-y-6">
      <Card className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
        <Input type="date" value={date} max={toDateInputValue()} onChange={(e) => e.target.value && setDate(e.target.value)} className="sm:w-48" />
        <div className="flex flex-wrap gap-2 text-sm">
          {STATUSES.map((s) => (
            <span key={s.value} className="rounded-full bg-slate-100 px-3 py-1 font-medium dark:bg-slate-800">
              {s.label} <span className="tabular font-bold">{counts[s.value]}</span>
            </span>
          ))}
        </div>
        <div className="flex gap-2 max-sm:[&>button]:flex-1 sm:ml-auto">
          <Button variant="outline" onClick={() => staff.forEach((s) => set(s.id, { status: "PRESENT" }))} disabled={!staff.length}>
            <CheckCheck className="h-4 w-4" /> All present
          </Button>
          <Button onClick={save} loading={saving} disabled={!staff.length}>
            <Save className="h-4 w-4" /> {saved ? "Update" : "Save"}
          </Button>
        </div>
      </Card>

      <Card className="overflow-hidden p-0">
        {loading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : staff.length === 0 ? (
          <EmptyState icon={IdCard} title="No staff at this campus" description="Add teachers or support staff first." />
        ) : (
          <div className="overflow-x-auto">
            <table className="card-table w-full text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/40">
                <tr>
                  <th className="px-4 py-3">Staff member</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Time in</th>
                  <th className="px-4 py-3">Time out</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {staff.map((s) => (
                  <tr key={s.id}>
                    <td data-cell="title" className="px-4 py-3">
                      <p className="font-medium">{s.name}</p>
                      <p className="text-xs text-slate-500">{[s.designation, s.department].filter(Boolean).join(" · ")}</p>
                    </td>
                    <td data-cell="full" className="px-4 py-3">
                      <div className="inline-flex rounded-xl max-md:flex bg-slate-100 p-1 dark:bg-slate-800">
                        {STATUSES.map((st) => (
                          <button
                            key={st.value}
                            type="button"
                            data-on={marks[s.id]?.status === st.value}
                            onClick={() => set(s.id, { status: st.value })}
                            className={cn("rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 max-md:flex-1 max-md:px-1 max-md:py-2.5 transition dark:text-slate-300", st.className)}
                          >
                            {st.label}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td data-label="Time in" className="px-4 py-3">
                      <Input type="time" aria-label={`Time in for ${s.name}`} className="h-10 sm:h-9 sm:w-32" value={marks[s.id]?.checkIn ?? ""} onChange={(e) => set(s.id, { checkIn: e.target.value })} />
                    </td>
                    <td data-label="Time out" className="px-4 py-3">
                      <Input type="time" aria-label={`Time out for ${s.name}`} className="h-10 sm:h-9 sm:w-32" value={marks[s.id]?.checkOut ?? ""} onChange={(e) => set(s.id, { checkOut: e.target.value })} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
