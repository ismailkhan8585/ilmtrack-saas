import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  FileBadge,
  GraduationCap,
  Landmark,
  Layers,
  MonitorSmartphone,
  ShieldCheck,
  UserPlus,
  Users,
  Wallet,
  Briefcase,
  ClipboardList,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { LeadDialog } from "@/components/demo/lead-dialog";
import { VendorContactLinks, WhatsAppButton } from "@/components/vendor/contact";
import { createMetadata } from "@/lib/seo";
import { env } from "@/lib/env";
import { VENDOR } from "@/lib/vendor";
import {
  PRODUCT_AUDIENCE,
  PRODUCT_DESCRIPTION,
  PRODUCT_FAQS,
  PRODUCT_KEYWORDS,
  PRODUCT_MODULES,
  PRODUCT_TITLE,
} from "@/lib/product-content";

export const metadata: Metadata = {
  ...createMetadata({ title: PRODUCT_TITLE, description: PRODUCT_DESCRIPTION, path: VENDOR.productPath }),
  keywords: PRODUCT_KEYWORDS,
  applicationName: VENDOR.brand,
};

const MODULE_ICONS: LucideIcon[] = [
  UserPlus,
  Wallet,
  CalendarCheck,
  ClipboardList,
  Building2,
  Users,
  BookOpen,
  Briefcase,
  Landmark,
  Layers,
  FileBadge,
  GraduationCap,
];

const HIGHLIGHTS = [
  { icon: MonitorSmartphone, title: "Works on any phone", text: "Nothing to install. Office staff, teachers and parents use it from their mobile or computer." },
  { icon: Building2, title: "Built for many campuses", text: "One login for the owner, combined reports across branches, separate access for each campus." },
  { icon: ShieldCheck, title: "Private and secure", text: "Every school gets its own portal. Parents see only their children; teachers only their classes." },
];

function jsonLd() {
  const url = `${env.NEXT_PUBLIC_APP_URL}${VENDOR.productPath}`;
  const org = {
    "@type": "Organization",
    "@id": `${env.NEXT_PUBLIC_APP_URL}/#vendor`,
    name: VENDOR.brand,
    url,
    email: VENDOR.email,
    telephone: VENDOR.phone,
    areaServed: { "@type": "Country", name: VENDOR.country },
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "sales",
        telephone: VENDOR.phone,
        email: VENDOR.email,
        areaServed: "PK",
        availableLanguage: ["English", "Urdu"],
      },
    ],
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      org,
      {
        "@type": "SoftwareApplication",
        name: VENDOR.brand,
        description: PRODUCT_DESCRIPTION,
        url,
        applicationCategory: "BusinessApplication",
        applicationSubCategory: "School management system",
        operatingSystem: "Web, Android, iOS, Windows",
        featureList: PRODUCT_MODULES.map((m) => m.title),
        audience: { "@type": "EducationalAudience", educationalRole: "school administrators" },
        publisher: { "@id": org["@id"] },
      },
      {
        "@type": "FAQPage",
        mainEntity: PRODUCT_FAQS.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };
}

export default function SchoolManagementSoftwarePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd()).replace(/</g, "\\u003c") }} />

      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur dark:border-slate-800 dark:bg-slate-950/85">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo name={VENDOR.brand} subtitle="School management software" href={VENDOR.productPath} />
          <nav className="flex items-center gap-2">
            <a href={`tel:${VENDOR.phone}`} className="hidden text-sm font-semibold text-slate-600 hover:text-brand-700 md:inline dark:text-slate-300">
              {VENDOR.phoneDisplay}
            </a>
            <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex">
              <Link href="/login">Live demo</Link>
            </Button>
            <LeadDialog source="product:nav">Get a quote</LeadDialog>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="hero-mesh relative overflow-hidden text-white">
          <div className="bg-dots-dark pointer-events-none absolute inset-0 opacity-40" />
          <div className="relative mx-auto max-w-5xl px-5 pb-24 pt-14 text-center sm:px-6 sm:py-28">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-gold-200 ring-1 ring-inset ring-white/15">
              For schools in {VENDOR.country}
            </p>
            <h1 className="mt-6 font-display text-[2rem] font-bold leading-tight sm:text-6xl">
              School management software that <span className="text-gradient-gold">runs your whole school</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed sm:mt-6 sm:text-lg sm:leading-relaxed text-white/75">
              Admissions, fees, attendance, exams and report cards, staff and payroll, accounts and a portal for every parent, all in one
              place and for every campus.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3 max-sm:[&>a]:w-full sm:mt-10">
              <Button size="lg" variant="gold" asChild>
                <Link href="/login">
                  Try the free live demo <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white" asChild>
                <a href={VENDOR.whatsappUrl} target="_blank" rel="noopener noreferrer">
                  Talk to us on WhatsApp
                </a>
              </Button>
            </div>
            <VendorContactLinks light className="mt-8 justify-center" />
          </div>
        </section>

        {/* Highlights */}
        <section className="mx-auto -mt-12 max-w-6xl px-6">
          <div className="grid gap-4 md:grid-cols-3">
            {HIGHLIGHTS.map((h) => (
              <div key={h.title} className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
                <h.icon className="h-6 w-6 text-brand-600 dark:text-gold-300" />
                <h2 className="mt-4 font-semibold text-slate-900 dark:text-white">{h.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{h.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Modules */}
        <section id="features" className="mx-auto max-w-7xl px-5 py-16 sm:px-6 sm:py-24">
          <p className="text-center text-sm font-semibold uppercase tracking-[0.18em] text-gold-600">Everything in one system</p>
          <h2 className="mx-auto mt-3 max-w-3xl text-center font-display text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
            Every module a school needs, from admission to report card
          </h2>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PRODUCT_MODULES.map((m, i) => {
              const Icon = MODULE_ICONS[i] ?? CheckCircle2;
              return (
                <article key={m.title} className="rounded-2xl border border-slate-200 p-6 transition hover:border-brand-300 hover:shadow-card dark:border-slate-800 dark:hover:border-brand-700">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-gold-300">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">{m.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{m.text}</p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Who it's for + demo */}
        <section className="bg-slate-50 py-16 sm:py-24 dark:bg-slate-900/40">
          <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold-600">Who it&apos;s for</p>
              <h2 className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white">Made for Pakistani schools of every size</h2>
              <ul className="mt-8 space-y-3">
                {PRODUCT_AUDIENCE.map((a) => (
                  <li key={a} className="flex gap-3 text-slate-700 dark:text-slate-300">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" /> {a}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl bg-brand-950 p-8 text-white shadow-card sm:p-10">
              <h2 className="font-display text-2xl font-bold">See it with a real sample school</h2>
              <p className="mt-3 leading-relaxed text-white/70">
                Open the live demo and sign in with one click as the school owner, a campus admin, a teacher, a parent or a student. No sign-up needed.
              </p>
              <Button variant="gold" className="mt-6" asChild>
                <Link href="/login">
                  Open the live demo <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* FAQ: plain <details> so the answers are in the page for search engines. */}
        <section id="faq" className="mx-auto max-w-3xl px-5 py-16 sm:px-6 sm:py-24">
          <p className="text-center text-sm font-semibold uppercase tracking-[0.18em] text-gold-600">FAQ</p>
          <h2 className="mt-3 text-center font-display text-3xl font-bold text-slate-900 dark:text-white">Questions schools ask us</h2>
          <div className="mt-12 space-y-3">
            {PRODUCT_FAQS.map((f) => (
              <details key={f.q} className="group rounded-2xl border border-slate-200 bg-white open:shadow-card dark:border-slate-800 dark:bg-slate-900">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 font-semibold text-slate-900 dark:text-white [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <ChevronDown className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
                </summary>
                <p className="px-6 pb-5 leading-relaxed text-slate-600 dark:text-slate-400">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="px-6 pb-24">
          <div className="hero-mesh relative mx-auto max-w-5xl overflow-hidden rounded-3xl px-5 py-12 text-center text-white sm:px-14">
            <h2 className="font-display text-3xl font-bold sm:text-4xl">Get {VENDOR.brand} for your school</h2>
            <p className="mx-auto mt-4 max-w-xl text-white/75">
              Tell us about your school and we&apos;ll set up your own portal with your campuses, classes and fee structure, and train your staff.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <LeadDialog source="product:contact" size="lg">
                Request a call back
              </LeadDialog>
              <Button size="lg" variant="outline" className="border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white" asChild>
                <a href={`mailto:${VENDOR.email}?subject=${encodeURIComponent(`${VENDOR.brand} for our school`)}`}>Email us</a>
              </Button>
            </div>
            <VendorContactLinks light className="mt-8 justify-center" />
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 py-10 dark:border-slate-800">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 text-sm text-slate-500 md:flex-row">
          <p>
            © {new Date().getFullYear()} {VENDOR.brand} · School management software for {VENDOR.country}
          </p>
          <VendorContactLinks />
        </div>
      </footer>
      <WhatsAppButton />
    </>
  );
}
