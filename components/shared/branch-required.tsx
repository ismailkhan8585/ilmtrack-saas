"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Building2, ChevronRight, Layers, Loader2 } from "lucide-react";

type Branch = { id: string; name: string; code: string; city: string | null; isActive: boolean };

/**
 * Shown to the owner in "All branches" mode on pages that work on a single
 * campus (attendance, timetable, results…). Picking a branch here switches
 * the whole portal to it.
 */
export function BranchRequired({ action = "manage this" }: { action?: string }) {
  const router = useRouter();
  const [branches, setBranches] = useState<Branch[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  useEffect(() => {
    fetch("/api/branches")
      .then((r) => r.json())
      .then((d) => setBranches((d.branches ?? []).filter((b: Branch) => b.isActive)))
      .catch(() => setBranches([]));
  }, []);

  async function pick(id: string) {
    setBusy(id);
    const res = await fetch("/api/branch-scope", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ branchId: id }),
    });
    if (!res.ok) {
      setBusy(null);
      toast.error("Could not switch branch");
      return;
    }
    startTransition(() => router.refresh());
  }

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-dashed border-slate-300 bg-white/70 p-8 text-center dark:border-slate-700 dark:bg-slate-900/60">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-300 to-gold-500 text-brand-900 shadow-glow">
        <Layers className="h-7 w-7" />
      </div>
      <h2 className="mt-5 font-display text-xl font-bold text-slate-900 dark:text-white">Choose a campus</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
        You are viewing all branches. Pick the campus you want to {action} for. You can switch back to the
        consolidated view anytime from the top bar.
      </p>

      <div className="mt-6 grid gap-2 text-left sm:grid-cols-2">
        {branches === null
          ? Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="h-16 rounded-2xl skeleton-shimmer" />
            ))
          : branches.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => pick(b.id)}
                disabled={!!busy}
                className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-card-hover disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-500"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-slate-800 dark:text-brand-200">
                  {busy === b.id ? <Loader2 className="h-5 w-5 animate-spin" /> : <Building2 className="h-5 w-5" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-slate-900 dark:text-white">{b.name}</span>
                  <span className="block truncate text-xs text-slate-500">{[b.code, b.city].filter(Boolean).join(" · ")}</span>
                </span>
                <ChevronRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5" />
              </button>
            ))}
      </div>
    </div>
  );
}
