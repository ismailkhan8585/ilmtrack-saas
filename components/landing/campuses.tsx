import { Building2, MapPin, Phone, UserRound, Users } from "lucide-react";
import type { PublicBranch } from "@/lib/school";

export function Campuses({ branches }: { branches: PublicBranch[] }) {
  return (
    <section id="campuses" className="scroll-mt-20 bg-white py-24 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold-600">Our campuses</p>
          <h2 className="mt-3 font-display text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">A campus close to home</h2>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">
            Every campus follows the same curriculum, assessment calendar and standards — so a transfer between campuses is seamless.
          </p>
        </div>

        {branches.length === 0 ? (
          <p className="mt-14 text-center text-slate-500">Campus details will be published here soon.</p>
        ) : (
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {branches.map((b, i) => (
              <article
                key={b.id}
                className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-card-hover dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="hero-mesh relative h-28 p-6">
                  <div className="bg-dots-dark absolute inset-0 opacity-40" />
                  <div className="relative flex items-start justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-inset ring-white/20">
                      <Building2 className="h-6 w-6 text-gold-300" />
                    </span>
                    <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-xs font-semibold text-white ring-1 ring-inset ring-white/20">
                      {i === 0 ? "Main campus" : b.code}
                    </span>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">{b.name}</h3>
                  {b.city && <p className="text-sm font-medium text-gold-700 dark:text-gold-300">{b.city}</p>}
                  <ul className="mt-5 space-y-3 text-sm text-slate-600 dark:text-slate-300">
                    {b.address && (
                      <li className="flex gap-3">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" /> {b.address}
                      </li>
                    )}
                    {b.phone && (
                      <li className="flex gap-3">
                        <Phone className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                        <a href={`tel:${b.phone.replace(/\s/g, "")}`} className="hover:text-brand-600">
                          {b.phone}
                        </a>
                      </li>
                    )}
                    {b.principalName && (
                      <li className="flex gap-3">
                        <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" /> Principal: {b.principalName}
                      </li>
                    )}
                    {b.students > 0 && (
                      <li className="flex gap-3">
                        <Users className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" /> {b.students.toLocaleString()} students enrolled
                      </li>
                    )}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
