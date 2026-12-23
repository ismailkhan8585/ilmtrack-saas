import { ClipboardList, MessageCircle, Phone, School, UserCheck } from "lucide-react";
import type { PublicSchool } from "@/lib/school";
import { EnquiryForm } from "./enquiry-form";

const STEPS = [
  { icon: School, title: "Visit or call a campus", body: "Meet the principal, tour the classrooms and ask anything." },
  { icon: ClipboardList, title: "Submit the form", body: "Bring the B-Form, previous results and two photographs." },
  { icon: UserCheck, title: "Assessment & interview", body: "A friendly placement test to find the right class." },
];

function whatsapp(phone: string) {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `92${digits.slice(1)}`;
  return `https://wa.me/${digits}?text=${encodeURIComponent("Assalam-o-Alaikum, I'd like to know about admissions.")}`;
}

export function Admissions({ school }: { school: PublicSchool }) {
  const phone = school.phone ?? school.branches.find((b) => b.phone)?.phone ?? null;

  return (
    <section id="admissions" className="scroll-mt-20 bg-white py-24 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-6">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-gold-300 via-gold-400 to-gold-500 p-8 text-brand-950 shadow-glow sm:p-12 lg:p-16">
          <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-white/30 blur-3xl" />
          <div className="relative grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-800">Admissions open</p>
              <h2 className="mt-3 font-display text-3xl font-extrabold leading-tight sm:text-4xl">Give your child the right start</h2>
              <p className="mt-4 max-w-lg text-lg text-brand-900/80">
                Seats are limited in every class. Speak to our admissions team today — we&apos;ll help you choose the right campus and class.
              </p>
              {phone && (
                <div className="mt-8 flex flex-wrap gap-3">
                  <a
                    href={`tel:${phone.replace(/\s/g, "")}`}
                    className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand-900 px-6 font-semibold text-white shadow-lg transition hover:bg-brand-800"
                  >
                    <Phone className="h-4 w-4" /> Call {phone}
                  </a>
                  <a
                    href={whatsapp(phone)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center gap-2 rounded-xl border-2 border-brand-900/80 px-6 font-semibold text-brand-950 transition hover:bg-brand-900/10"
                  >
                    <MessageCircle className="h-4 w-4" /> WhatsApp us
                  </a>
                </div>
              )}
            </div>
            {school.branches.length > 0 ? (
              <EnquiryForm branches={school.branches} />
            ) : null}
          </div>
          <ol className="relative mt-10 grid gap-4 md:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-4 rounded-2xl bg-white/70 p-5 shadow-sm backdrop-blur">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-900 font-display font-bold text-gold-300">{i + 1}</span>
                  <div>
                    <p className="flex items-center gap-2 font-display font-semibold">
                      <s.icon className="h-4 w-4" /> {s.title}
                    </p>
                    <p className="mt-0.5 text-sm text-brand-900/75">{s.body}</p>
                  </div>
                </li>
              ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
