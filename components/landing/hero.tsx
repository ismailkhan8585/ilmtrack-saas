import { ArrowRight, Award, Building2, CalendarCheck, CheckCircle2, GraduationCap, Users, Wallet } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PublicSchool } from "@/lib/school";

function Stat({ icon: Icon, value, label }: { icon: typeof Users; value: string; label: string }) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 ring-1 ring-inset ring-white/15 sm:h-11 sm:w-11">
        <Icon className="h-5 w-5 text-gold-300" />
      </span>
      <div>
        <p className="tabular font-display text-2xl font-bold text-white">{value}</p>
        <p className="text-[11px] font-medium uppercase tracking-wide text-white/60 sm:text-xs sm:tracking-wider">{label}</p>
      </div>
    </div>
  );
}

export function Hero({ school, demo = false }: { school: PublicSchool; demo?: boolean }) {
  const { totals } = school;
  const cities = [...new Set(school.branches.map((b) => b.city).filter(Boolean))];

  return (
    <section className={cn("hero-mesh relative overflow-hidden pb-14 sm:pb-20 sm:pt-40 lg:pb-28", demo ? "pt-36" : "pt-28")}>
      <div className="bg-dots-dark pointer-events-none absolute inset-0 opacity-50" />
      <div className="pointer-events-none absolute -left-32 top-24 h-96 w-96 rounded-full bg-gold-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-[28rem] w-[28rem] rounded-full bg-sky-400/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 sm:gap-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-4 py-1.5 text-sm font-medium text-gold-200">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold-300" />
            Admissions open for the new session
          </span>
          <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
            {school.name}
            <span className="text-gradient-gold mt-2 block text-2xl leading-tight sm:text-4xl lg:text-[2.75rem]">
              {school.tagline ?? "Where every child is known, nurtured and inspired."}
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed sm:mt-6 sm:text-lg sm:leading-relaxed text-white/75">
            {totals.branches > 1
              ? `One school, ${totals.branches} campuses${cities.length ? ` across ${cities.join(", ")}` : ""} — the same curriculum, the same standards and one connected portal for every family.`
              : "Strong academics, caring teachers and a connected portal that keeps every family in the loop."}
          </p>
          <div className="mt-8 flex flex-wrap gap-3 max-sm:[&>a]:w-full sm:mt-9">
            <Button variant="gold" size="lg" asChild>
              <a href="#admissions">
                Apply for admission <ArrowRight className="h-4 w-4" />
              </a>
            </Button>
            {demo ? (
              <Button size="lg" variant="outline" className="border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white" asChild>
                <Link href="/login">Explore the live portal</Link>
              </Button>
            ) : (
              <Button size="lg" variant="outline" className="border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white" asChild>
                <a href="#campuses">Find a campus</a>
              </Button>
            )}
          </div>

          <div className="mt-10 grid max-w-xl grid-cols-3 gap-4 sm:mt-12 sm:gap-6">
            <Stat icon={Building2} value={totals.branches ? String(totals.branches) : "—"} label={totals.branches === 1 ? "Campus" : "Campuses"} />
            <Stat icon={Users} value={totals.students ? `${totals.students.toLocaleString()}+` : "—"} label="Students" />
            <Stat icon={GraduationCap} value={totals.teachers ? `${totals.teachers}+` : "—"} label="Teachers" />
          </div>
        </div>

        {/* Product glimpse: what a parent sees in the portal */}
        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="animate-float rounded-3xl border border-white/15 bg-white/[0.07] p-3 shadow-2xl backdrop-blur-xl">
            <div className="rounded-2xl bg-white p-4 text-slate-900 sm:p-6 shadow-xl dark:bg-slate-900 dark:text-white">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 font-display font-bold text-white">AR</span>
                <div className="min-w-0">
                  <p className="font-semibold">Ayesha Rehman</p>
                  <p className="text-xs text-slate-500">Class 6 · Section A{school.branches[0] ? ` · ${school.branches[0].name}` : ""}</p>
                </div>
                <span className="ml-auto shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Present<span className="max-sm:hidden"> today</span></span>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-3">
                {[
                  { icon: CalendarCheck, label: "Attendance", value: "96%", tone: "text-emerald-600 bg-emerald-50" },
                  { icon: Award, label: "Mid-term", value: "A+", tone: "text-gold-700 bg-gold-50" },
                  { icon: Wallet, label: "Fees", value: "Paid", tone: "text-brand-600 bg-brand-50" },
                ].map((t) => (
                  <div key={t.label} className="rounded-xl border border-slate-100 px-1.5 py-3 text-center sm:p-3 dark:border-slate-800">
                    <span className={`mx-auto flex h-8 w-8 items-center justify-center rounded-lg ${t.tone}`}>
                      <t.icon className="h-4 w-4" />
                    </span>
                    <p className="mt-2 font-display text-lg font-bold">{t.value}</p>
                    <p className="text-[11px] text-slate-500">{t.label}</p>
                  </div>
                ))}
              </div>
              <div className="mt-5 space-y-2.5">
                {[
                  ["Mathematics", 92],
                  ["English", 88],
                  ["Science", 95],
                ].map(([subject, pct]) => (
                  <div key={subject} className="flex items-center gap-3 text-sm">
                    <span className="w-24 text-slate-600">{subject}</span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-brand-50">
                      <span className="block h-full rounded-full bg-[var(--chart-series-1)]" style={{ width: `${pct}%` }} />
                    </span>
                    <span className="tabular w-9 text-right font-semibold">{pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="absolute -bottom-6 -left-4 hidden items-center gap-3 rounded-2xl border border-white/10 bg-brand-900/90 px-4 py-3 text-white shadow-xl backdrop-blur sm:flex">
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            <div className="text-sm">
              <p className="font-semibold">Fee receipt sent</p>
              <p className="text-xs text-white/60">Instant PDF for every payment</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
