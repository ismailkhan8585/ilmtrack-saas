"use client";

import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";

export type PickedStudent = { id: string; name: string; studentId: string; className?: string | null };

type Hit = {
  id: string;
  name: string;
  studentId: string;
  fatherName: string | null;
  class: { name: string } | null;
  section: { name: string } | null;
  branch: { name: string };
};

/** Type-ahead student search (name, admission no., father's name or phone). */
export function StudentPicker({
  value,
  onChange,
  showBranch,
}: {
  value: PickedStudent | null;
  onChange: (s: PickedStudent | null) => void;
  showBranch?: boolean;
}) {
  const [q, setQ] = useState("");
  const [result, setResult] = useState<{ q: string; hits: Hit[] }>({ q: "", hits: [] });

  useEffect(() => {
    const term = q.trim();
    if (!term) return;
    const t = setTimeout(() => {
      fetch(`/api/students/search?q=${encodeURIComponent(term)}`)
        .then((r) => r.json())
        .then((d) => setResult({ q: term, hits: d.students ?? [] }))
        .catch(() => setResult({ q: term, hits: [] }));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  if (value) {
    return (
      <div className="flex items-center justify-between rounded-lg border border-brand-200 bg-brand-50/60 px-3 py-2 text-sm dark:border-brand-400/30 dark:bg-brand-400/10">
        <span>
          <span className="font-semibold">{value.name}</span>{" "}
          <span className="font-mono text-xs text-slate-500">{value.studentId}</span>
          {value.className && <span className="text-slate-500"> · {value.className}</span>}
        </span>
        <button type="button" onClick={() => onChange(null)} className="rounded p-1 text-slate-500 hover:bg-white" aria-label="Clear student">
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  const hits = q.trim() && result.q === q.trim() ? result.hits : [];
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <Input className="pl-9" placeholder="Search name, admission no. or phone" value={q} onChange={(e) => setQ(e.target.value)} />
      {hits.length > 0 && (
        <ul className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-700 dark:bg-slate-900">
          {hits.map((h) => (
            <li key={h.id}>
              <button
                type="button"
                className="w-full px-3 py-2 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800"
                onClick={() => {
                  onChange({ id: h.id, name: h.name, studentId: h.studentId, className: h.class?.name });
                  setQ("");
                }}
              >
                <span className="font-medium">{h.name}</span>{" "}
                <span className="font-mono text-xs text-slate-500">{h.studentId}</span>
                <span className="block text-xs text-slate-500">
                  {[h.class && `${h.class.name}${h.section ? `-${h.section.name}` : ""}`, h.fatherName && `s/o ${h.fatherName}`, showBranch && h.branch.name]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
