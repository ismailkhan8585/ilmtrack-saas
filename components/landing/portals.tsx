import Link from "next/link";
import { ArrowRight, BellRing, CalendarCheck, ClipboardCheck, FileDown, GraduationCap, Smartphone, UserRound, Users, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";

const PORTALS = [
  {
    icon: Users,
    who: "Parents",
    items: [
      { icon: CalendarCheck, text: "Daily attendance calendar" },
      { icon: FileDown, text: "Results & printable report cards" },
      { icon: Wallet, text: "Fee history and dues at a glance" },
      { icon: BellRing, text: "School & campus notices" },
    ],
  },
  {
    icon: GraduationCap,
    who: "Students",
    items: [
      { icon: CalendarCheck, text: "Weekly timetable, today highlighted" },
      { icon: FileDown, text: "Exam results by subject" },
      { icon: CalendarCheck, text: "Own attendance record" },
      { icon: BellRing, text: "Announcements" },
    ],
  },
  {
    icon: UserRound,
    who: "Teachers",
    items: [
      { icon: ClipboardCheck, text: "Mark attendance in seconds" },
      { icon: FileDown, text: "Enter marks — grades auto-calculated" },
      { icon: CalendarCheck, text: "Personal timetable" },
      { icon: BellRing, text: "Staff notices" },
    ],
  },
];

export function Portals() {
  return (
    <section id="portals" className="relative scroll-mt-20 overflow-hidden bg-brand-950 py-24 text-white">
      <div className="bg-dots-dark pointer-events-none absolute inset-0 opacity-40" />
      <div className="pointer-events-none absolute -right-32 top-0 h-96 w-96 rounded-full bg-gold-500/15 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-6">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-gold-300">
              <Smartphone className="h-4 w-4" /> Always connected
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">Your child&apos;s school day, in your pocket</h2>
            <p className="mt-4 text-lg text-white/70">
              Every family, student and teacher gets a secure login. Works beautifully on any phone — no app to install.
            </p>
          </div>
          <Button variant="gold" size="lg" asChild>
            <Link href="/login">
              Open the portal <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {PORTALS.map((p) => (
            <div key={p.who} className="rounded-3xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur transition hover:border-gold-400/40 hover:bg-white/[0.07]">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-300 to-gold-500 text-brand-900">
                  <p.icon className="h-6 w-6" />
                </span>
                <h3 className="font-display text-xl font-semibold">For {p.who.toLowerCase()}</h3>
              </div>
              <ul className="mt-6 space-y-3.5">
                {p.items.map((it) => (
                  <li key={it.text} className="flex items-center gap-3 text-sm text-white/80">
                    <it.icon className="h-4 w-4 shrink-0 text-gold-300" /> {it.text}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
