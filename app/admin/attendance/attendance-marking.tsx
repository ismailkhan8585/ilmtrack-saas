"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { CalendarCheck, CheckCheck, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { EmptyState } from "@/components/shared/empty-state";
import { cn, toDateInputValue } from "@/lib/utils";

export type RosterStudent = {
  id: string;
  name: string;
  photo: string | null;
  studentId: string;
  classId: string | null;
  sectionId: string | null;
};

export type RosterClass = { id: string; name: string; sections: { id: string; name: string }[] };

type Status = "PRESENT" | "ABSENT" | "LATE" | "LEAVE";

const STATUS_META: Record<Status, { label: string; key: string; on: string; dot: string }> = {
  PRESENT: { label: "Present", key: "P", on: "bg-emerald-500 text-white", dot: "bg-emerald-500" },
  ABSENT: { label: "Absent", key: "A", on: "bg-red-500 text-white", dot: "bg-red-500" },
  LATE: { label: "Late", key: "L", on: "bg-amber-500 text-white", dot: "bg-amber-500" },
  LEAVE: { label: "Leave", key: "Lv", on: "bg-indigo-500 text-white", dot: "bg-indigo-500" },
};
const ORDER: Status[] = ["PRESENT", "ABSENT", "LATE", "LEAVE"];

const field =
  "h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:focus:ring-slate-800";

export function AttendanceMarking({ classes, students }: { classes: RosterClass[]; students: RosterStudent[] }) {
  const today = toDateInputValue();
  const [date, setDate] = useState(today);
  const [classId, setClassId] = useState(classes[0]?.id ?? "");
  const [sectionId, setSectionId] = useState("");
  const [q, setQ] = useState("");
  const [statuses, setStatuses] = useState<Record<string, Status>>({});
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [loadedDate, setLoadedDate] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const cls = classes.find((c) => c.id === classId);

  const roster = useMemo(
    () =>
      students.filter(
        (s) => (!classId || s.classId === classId) && (!sectionId || s.sectionId === sectionId)
      ),
    [students, classId, sectionId]
  );
  const visible = useMemo(() => {
    const term = q.trim().toLowerCase();
    return term ? roster.filter((s) => s.name.toLowerCase().includes(term) || s.studentId.toLowerCase().includes(term)) : roster;
  }, [roster, q]);

  // Load marks already saved for the chosen day.
  useEffect(() => {
    let cancelled = false;
    fetch(`/api/attendance?date=${date}`)
      .then((r) => (r.ok ? r.json() : { records: [] }))
      .then((d: { records: { studentId: string; status: Status }[] }) => {
        if (cancelled) return;
        setStatuses(Object.fromEntries(d.records.map((r) => [r.studentId, r.status])));
        setSaved(new Set(d.records.map((r) => r.studentId)));
      })
      .catch(() => !cancelled && toast.error("Could not load saved attendance"))
      .finally(() => !cancelled && setLoadedDate(date));
    return () => {
      cancelled = true;
    };
  }, [date]);

  const loadingDay = loadedDate !== date;
  const statusOf = (id: string): Status => statuses[id] ?? "PRESENT";
  const counts = ORDER.reduce(
    (acc, s) => ({ ...acc, [s]: roster.filter((st) => statusOf(st.id) === s).length }),
    {} as Record<Status, number>
  );
  const alreadyMarked = roster.filter((s) => saved.has(s.id)).length;

  function setAll(status: Status) {
    setStatuses((prev) => ({ ...prev, ...Object.fromEntries(roster.map((s) => [s.id, status])) }));
  }

  async function submit() {
    if (roster.length === 0) return;
    setSaving(true);
    const res = await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        classId: classId || undefined,
        sectionId: sectionId || undefined,
        date,
        records: roster.map((s) => ({ studentId: s.id, status: statusOf(s.id) })),
      }),
    });
    setSaving(false);
    if (res.ok) {
      setSaved((prev) => new Set([...prev, ...roster.map((s) => s.id)]));
      toast.success(`Attendance saved for ${roster.length} students`);
    } else {
      const err = await res.json().catch(() => ({}));
      toast.error(typeof err.error === "string" ? err.error : "Failed to save attendance");
    }
  }

  if (students.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900">
        <EmptyState icon={CalendarCheck} title="No students to mark" description="Active students placed in classes will appear here." />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card max-md:[&>:first-child]:col-span-2 max-md:[&>:last-child]:col-span-2 md:flex md:flex-row md:items-end dark:border-slate-800 dark:bg-slate-900/80">
        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-500">
          Date
          <input type="date" value={date} max={today} onChange={(e) => e.target.value && setDate(e.target.value)} className={field} />
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-500">
          Class
          <select
            value={classId}
            onChange={(e) => {
              setClassId(e.target.value);
              setSectionId("");
            }}
            className={cn(field, "w-full md:min-w-40")}
          >
            <option value="">All classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-500">
          Section
          <select
            value={sectionId}
            onChange={(e) => setSectionId(e.target.value)}
            disabled={!cls || cls.sections.length === 0}
            className={cn(field, "w-full disabled:opacity-50 md:min-w-32")}
          >
            <option value="">All sections</option>
            {cls?.sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a student" className={cn(field, "w-full pl-9")} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {ORDER.map((s) => (
          <div key={s} className="flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-white px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3 dark:border-slate-800 dark:bg-slate-900/80">
            <span className={cn("h-2.5 w-2.5 rounded-full", STATUS_META[s].dot)} />
            <span className="text-sm text-slate-600 dark:text-slate-300">{STATUS_META[s].label}</span>
            <span className="tabular ml-auto font-display text-xl font-bold text-slate-900 dark:text-white">{counts[s]}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          {loadingDay ? (
            "Loading saved marks…"
          ) : alreadyMarked > 0 ? (
            <>
              <span className="font-semibold text-emerald-600">{alreadyMarked}</span> of {roster.length} already saved for this day — changes will update them.
            </>
          ) : (
            <>Not marked yet for this day. Everyone starts as present; tap to change.</>
          )}
        </p>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setAll("PRESENT")}>
            <CheckCheck className="h-4 w-4" /> All present
          </Button>
          <Button variant="secondary" onClick={() => setAll("ABSENT")}>
            All absent
          </Button>
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 py-12 text-center text-sm text-slate-500 dark:border-slate-700">
          No students in this selection.
        </p>
      ) : (
        <ul className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((student) => {
            const status = statusOf(student.id);
            return (
              <li
                key={student.id}
                className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 max-[374px]:flex-wrap dark:border-slate-800 dark:bg-slate-900/80"
              >
                <Avatar className="h-10 w-10">
                  <AvatarImage src={student.photo ?? undefined} />
                  <AvatarFallback name={student.name} className="text-xs" />
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{student.name}</p>
                  <p className="font-mono text-xs text-slate-500">{student.studentId}</p>
                </div>
                <div className="flex gap-1 max-[374px]:w-full max-[374px]:[&>button]:flex-1" role="radiogroup" aria-label={`Attendance for ${student.name}`}>
                  {ORDER.map((s) => (
                    <button
                      key={s}
                      type="button"
                      role="radio"
                      aria-checked={status === s}
                      title={STATUS_META[s].label}
                      onClick={() => setStatuses((prev) => ({ ...prev, [student.id]: s }))}
                      className={cn(
                        "h-10 min-w-9 rounded-lg px-1 text-xs font-bold transition sm:h-8 sm:min-w-8 sm:px-1.5",
                        status === s
                          ? STATUS_META[s].on
                          : "bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
                      )}
                    >
                      {STATUS_META[s].key}
                    </button>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="sticky bottom-[calc(var(--bottom-nav)+0.75rem)] z-10 lg:bottom-4 flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/90 p-3 pl-5 shadow-lg backdrop-blur dark:border-slate-700 dark:bg-slate-900/90">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          <span className="tabular font-semibold">{roster.length}</span> students · {date === today ? "today" : date}
        </p>
        <Button variant="gold" onClick={submit} loading={saving} disabled={loadingDay || roster.length === 0}>
          Save attendance
        </Button>
      </div>
    </div>
  );
}
