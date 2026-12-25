import Link from "next/link";
import { ArrowLeft, Building2, CalendarCheck, FileDown, Wallet } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import type { PublicSchool } from "@/lib/school";

/** Split-screen frame shared by the sign-in and password help pages. */
export function AuthShell({ school, children }: { school: PublicSchool; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-white dark:bg-slate-950">
      <aside className="hero-mesh relative hidden w-[46%] flex-col justify-between overflow-hidden p-12 text-white lg:flex">
        <div className="bg-dots-dark pointer-events-none absolute inset-0 opacity-50" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-gold-500/20 blur-3xl" />
        <div className="relative">
          <Logo light name={school.name} subtitle={school.tagline ?? undefined} />
        </div>
        <div className="relative max-w-md">
          <h1 className="font-display text-4xl font-bold leading-tight">
            One portal for every <span className="text-gradient-gold">family, student and teacher</span>
          </h1>
          <ul className="mt-8 space-y-4 text-white/80">
            {[
              { icon: CalendarCheck, text: "Attendance marked and visible the same day" },
              { icon: FileDown, text: "Results and report cards, ready to download" },
              { icon: Wallet, text: "Fee dues and receipts, always up to date" },
            ].map((f) => (
              <li key={f.text} className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 ring-1 ring-inset ring-white/15">
                  <f.icon className="h-4 w-4 text-gold-300" />
                </span>
                {f.text}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative flex flex-wrap gap-2">
          {school.branches.slice(0, 4).map((b) => (
            <span key={b.id} className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium ring-1 ring-inset ring-white/15">
              <Building2 className="h-3.5 w-3.5 text-gold-300" /> {b.name}
            </span>
          ))}
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between gap-4 px-5 py-4 sm:p-6">
          <Link href="/" className="inline-flex shrink-0 items-center gap-1.5 py-2 text-sm font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white">
            <ArrowLeft className="h-4 w-4" /> <span className="sm:hidden">Website</span>
            <span className="hidden sm:inline">Back to website</span>
          </Link>
          <div className="min-w-0 lg:hidden">
            <Logo name={school.name} />
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 pb-12 max-sm:items-start sm:px-6 sm:pb-16">
          <div className="w-full max-w-sm">{children}</div>
        </div>
      </main>
    </div>
  );
}
