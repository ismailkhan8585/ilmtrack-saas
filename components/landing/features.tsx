import { BookOpenCheck, HeartHandshake, Microscope, ShieldCheck, Trophy, UsersRound } from "lucide-react";

const PILLARS = [
  {
    icon: BookOpenCheck,
    title: "Strong academics",
    body: "A structured curriculum with regular assessments, so progress is measured — and celebrated — every term.",
  },
  {
    icon: UsersRound,
    title: "Qualified, caring teachers",
    body: "Experienced faculty and small sections mean every child gets noticed, encouraged and supported.",
  },
  {
    icon: Microscope,
    title: "Learning by doing",
    body: "Science and computer labs, reading corners and project work that turn lessons into real understanding.",
  },
  {
    icon: Trophy,
    title: "Beyond the classroom",
    body: "Sports, debates, Quran and character education that build confident, well-rounded young people.",
  },
  {
    icon: ShieldCheck,
    title: "Safe & disciplined campuses",
    body: "Secure premises, trained staff and daily attendance tracking — with parents informed the same day.",
  },
  {
    icon: HeartHandshake,
    title: "Parents as partners",
    body: "Regular parent-teacher meetings plus an online portal for attendance, results, fees and notices.",
  },
];

export function Features() {
  return (
    <section id="why-us" className="scroll-mt-20 bg-slate-50 py-24 dark:bg-slate-900/40">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold-600">Why families choose us</p>
            <h2 className="mt-3 font-display text-3xl font-bold leading-tight text-slate-900 sm:text-4xl dark:text-white">
              An education that shapes both mind and character
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-slate-600 dark:text-slate-400">
              We combine academic rigour with values and warmth — and we keep you closely involved at every step of your child&apos;s journey.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {PILLARS.map((p) => (
              <div
                key={p.title}
                className="group rounded-3xl border border-slate-200 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-gold-300 hover:shadow-card-hover dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 transition group-hover:bg-gradient-to-br group-hover:from-gold-300 group-hover:to-gold-500 group-hover:text-brand-900 dark:bg-slate-800 dark:text-brand-200">
                  <p.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 font-display text-lg font-semibold text-slate-900 dark:text-white">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
