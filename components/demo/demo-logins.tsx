"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { ArrowRight, BookOpenCheck, Building2, Crown, GraduationCap, Loader2, Users, type LucideIcon } from "lucide-react";
import { DEMO_ACCOUNTS, type DemoRole } from "@/lib/demo";
import { cn } from "@/lib/utils";

const ICONS: Record<DemoRole, LucideIcon> = {
  OWNER: Crown,
  BRANCH_ADMIN: Building2,
  TEACHER: BookOpenCheck,
  PARENT: Users,
  STUDENT: GraduationCap,
};

/** One-click "Explore as…" cards for the public demo. */
export function DemoLogins({ callbackUrl = "/dashboard" }: { callbackUrl?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<DemoRole | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function enter(role: DemoRole) {
    setBusy(role);
    setError(null);
    const result = await signIn("demo", { role, redirect: false }).catch(() => null);
    if (!result || result.error) {
      setBusy(null);
      setError("The demo is being refreshed. Please try again in a minute.");
      return;
    }
    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-700 dark:text-gold-300">Live demo · no sign-up</p>
      <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl text-slate-900 dark:text-white">Explore as…</h2>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Pick a role and you&apos;re in. Each one has its own dashboard.</p>
      <div className="mt-5 grid gap-2.5 sm:mt-6">
        {(Object.keys(DEMO_ACCOUNTS) as DemoRole[]).map((role) => {
          const a = DEMO_ACCOUNTS[role];
          const Icon = ICONS[role];
          return (
            <button
              key={role}
              type="button"
              disabled={busy !== null}
              onClick={() => enter(role)}
              className={cn(
                "group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-left sm:gap-4 sm:p-4 transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-brand-400/50",
                busy === role && "border-brand-400 ring-4 ring-brand-100 dark:ring-slate-800"
              )}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-slate-800 dark:text-brand-200">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-semibold text-slate-900 dark:text-white">{a.title}</span>
                  <span className="text-xs text-slate-500">{a.person}</span>
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-slate-500 dark:text-slate-400">{a.blurb}</span>
              </span>
              {busy === role ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-brand-600" />
              ) : (
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand-600" />
              )}
            </button>
          );
        })}
      </div>
      {error && <p className="mt-3 text-sm font-medium text-red-600">{error}</p>}
    </div>
  );
}
