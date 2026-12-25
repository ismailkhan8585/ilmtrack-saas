import Link from "next/link";
import { Globe, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import type { PublicSchool } from "@/lib/school";
import { VENDOR } from "@/lib/vendor";

export function Footer({ school }: { school: PublicSchool }) {
  return (
    <footer className="bg-brand-950 text-white">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="min-w-0 lg:col-span-2">
            <Logo light name={school.name} subtitle={school.tagline ?? undefined} />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/60">
              Nurturing knowledge, character and confidence{school.totals.branches > 1 ? ` across ${school.totals.branches} campuses` : ""}.
            </p>
            <p className="mt-3 font-urdu text-lg text-gold-300" dir="rtl" lang="ur">
              علم — روشنی کا سفر
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-white/70">
              {school.address && (
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" /> {school.address}
                </li>
              )}
              {school.phone && (
                <li className="flex gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" /> {school.phone}
                </li>
              )}
              {school.email && (
                <li className="flex gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                  <a href={`mailto:${school.email}`} className="hover:text-white">
                    {school.email}
                  </a>
                </li>
              )}
              {school.website && (
                <li className="flex gap-3">
                  <Globe className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                  <a href={school.website} className="hover:text-white" target="_blank" rel="noopener noreferrer">
                    {school.website.replace(/^https?:\/\//, "")}
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-gold-300">Campuses</h4>
            <ul className="space-y-2.5 text-sm text-white/70">
              {school.branches.length === 0 && <li>Coming soon</li>}
              {school.branches.map((b) => (
                <li key={b.id}>
                  <a href="#campuses" className="hover:text-white">
                    {b.name}
                  </a>
                  {b.phone && <span className="block text-xs text-white/45">{b.phone}</span>}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-gold-300">Quick links</h4>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li>
                <a href="#admissions" className="hover:text-white">
                  Admissions
                </a>
              </li>
              <li>
                <a href="#why-us" className="hover:text-white">
                  Why choose us
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-white">
                  FAQ
                </a>
              </li>
              <li>
                <Link href="/login" className="hover:text-white">
                  Parent, student &amp; staff login
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-8 text-sm text-white/50 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {school.name}. All rights reserved.
          </p>
          <p className="text-center sm:text-right">
            School portal by{" "}
            <Link href={VENDOR.productPath} className="font-semibold text-white/75 hover:text-white">
              {VENDOR.brand} school management software
            </Link>
            <span className="block text-xs">
              <a href={`tel:${VENDOR.phone}`} className="hover:text-white">
                {VENDOR.phoneDisplay}
              </a>
              {" · "}
              <a href={`mailto:${VENDOR.email}`} className="hover:text-white">
                {VENDOR.email}
              </a>
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
