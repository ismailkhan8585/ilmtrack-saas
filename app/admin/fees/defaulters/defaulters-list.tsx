"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BadgeCheck, MessageCircle, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { formatCurrency, formatPeriod } from "@/lib/utils";

type Defaulter = {
  student: {
    id: string;
    name: string;
    studentId: string;
    phone: string | null;
    fatherName: string | null;
    class: { name: string } | null;
    branch: { name: string };
  };
  totalDue: number;
  oldest: { month: number; year: number };
  fees: { type: string; month: number; year: number; amount: number }[];
};

/** Pakistani mobile numbers to wa.me format (03xx… → 923xx…). */
function whatsappLink(phone: string, message: string) {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `92${digits.slice(1)}`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

function monthsOverdue(oldest: { month: number; year: number }) {
  const now = new Date();
  return (now.getFullYear() - oldest.year) * 12 + (now.getMonth() + 1 - oldest.month);
}

export function DefaultersList({ showBranch }: { showBranch: boolean }) {
  const [defaulters, setDefaulters] = useState<Defaulter[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [branch, setBranch] = useState("");

  useEffect(() => {
    fetch("/api/fees/defaulters")
      .then((r) => r.json())
      .then((d) => setDefaulters(d.defaulters ?? []))
      .finally(() => setLoading(false));
  }, []);

  const branches = useMemo(() => [...new Set(defaulters.map((d) => d.student.branch.name))].sort(), [defaulters]);
  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return defaulters.filter(
      (d) =>
        (!branch || d.student.branch.name === branch) &&
        (!term ||
          d.student.name.toLowerCase().includes(term) ||
          d.student.studentId.toLowerCase().includes(term) ||
          (d.student.class?.name ?? "").toLowerCase().includes(term))
    );
  }, [defaulters, q, branch]);

  const totalDue = filtered.reduce((s, d) => s + d.totalDue, 0);
  const longOverdue = filtered.filter((d) => monthsOverdue(d.oldest) >= 3).length;

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  if (defaulters.length === 0) {
    return (
      <Card>
        <EmptyState icon={BadgeCheck} title="No outstanding dues" description="Every billed fee has been collected. Excellent work!" />
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <div className="stat-grid grid gap-4 sm:grid-cols-3">
        <Summary label="Total outstanding" value={formatCurrency(totalDue)} tone="text-rose-600 dark:text-rose-400" />
        <Summary label="Students with dues" value={String(filtered.length)} />
        <Summary label="Overdue 3+ months" value={String(longOverdue)} tone={longOverdue ? "text-amber-600 dark:text-amber-400" : undefined} />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter by name, admission no or class"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm focus:outline-none focus:ring-4 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:focus:ring-slate-800"
          />
        </div>
        {showBranch && branches.length > 1 && (
          <select
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
            aria-label="Filter by campus"
          >
            <option value="">All campuses</option>
            {branches.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900/80">
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {filtered.map((d) => {
            const overdue = monthsOverdue(d.oldest);
            const reminder = `Assalam-o-Alaikum${d.student.fatherName ? ` ${d.student.fatherName}` : ""}. This is a reminder that fee dues of ${formatCurrency(d.totalDue)} are outstanding for ${d.student.name} (${d.student.studentId}) since ${formatPeriod(d.oldest.month, d.oldest.year)}. Kindly clear them at your earliest. Thank you.`;
            return (
              <li key={d.student.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/admin/students/${d.student.id}`} className="font-semibold text-slate-900 hover:text-brand-600 dark:text-white">
                      {d.student.name}
                    </Link>
                    {overdue >= 3 && (
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300">
                        {overdue} months overdue
                      </span>
                    )}
                  </div>
                  <p className="truncate text-sm text-slate-500">
                    <span className="font-mono">{d.student.studentId}</span> · {d.student.class?.name ?? "No class"}
                    {showBranch ? ` · ${d.student.branch.name}` : ""} · {d.fees.length} unpaid since {formatPeriod(d.oldest.month, d.oldest.year)}
                  </p>
                </div>
                <p className="tabular font-display text-lg font-bold text-rose-600 dark:text-rose-400">{formatCurrency(d.totalDue)}</p>
                <div className="flex gap-2">
                  {d.student.phone && (
                    <Button variant="outline" size="sm" asChild>
                      <a href={whatsappLink(d.student.phone, reminder)} target="_blank" rel="noopener noreferrer">
                        <MessageCircle className="h-4 w-4" /> Remind
                      </a>
                    </Button>
                  )}
                  <Button variant="gold" size="sm" asChild>
                    <Link href={`/admin/fees/collect?student=${d.student.id}`}>Collect</Link>
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function Summary({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/80">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`tabular mt-1 font-display text-2xl font-bold ${tone ?? "text-slate-900 dark:text-white"}`}>{value}</p>
    </div>
  );
}
