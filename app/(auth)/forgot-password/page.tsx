import Link from "next/link";
import { ArrowLeft, KeyRound, Phone } from "lucide-react";
import { createMetadata } from "@/lib/seo";
import { getPublicSchool } from "@/lib/school";
import { AuthShell } from "../auth-shell";

// School & campus details can change; refresh the prerendered page every 10 minutes.
export const revalidate = 600;

export async function generateMetadata() {
  const school = await getPublicSchool();
  return createMetadata({ title: "Password help", siteName: school.name, description: "Reset your portal password.", path: "/forgot-password", noIndex: true });
}

export default async function ForgotPasswordPage() {
  const school = await getPublicSchool();
  const contacts = school.branches.filter((b) => b.phone);

  return (
    <AuthShell school={school}>
      <div className="animate-fade-up">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-50 text-gold-600 dark:bg-gold-500/10 dark:text-gold-300">
          <KeyRound className="h-6 w-6" />
        </span>
        <h2 className="mt-5 font-display text-3xl font-bold text-slate-900 dark:text-white">Forgot your password?</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          For your family&apos;s privacy, passwords are reset by your campus office. Call or visit them with your child&apos;s admission number and they&apos;ll set a new one for you straight away.
        </p>

        {(contacts.length > 0 || school.phone) && (
          <ul className="mt-6 divide-y divide-slate-100 rounded-2xl border border-slate-200 dark:divide-slate-800 dark:border-slate-700">
            {school.phone && contacts.length === 0 && (
              <li className="flex items-center justify-between px-4 py-3 text-sm">
                <span className="font-medium">{school.name}</span>
                <a href={`tel:${school.phone.replace(/\s/g, "")}`} className="flex items-center gap-1.5 font-semibold text-brand-600 dark:text-brand-200">
                  <Phone className="h-4 w-4" /> {school.phone}
                </a>
              </li>
            )}
            {contacts.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <span className="font-medium">{b.name}</span>
                <a href={`tel:${b.phone!.replace(/\s/g, "")}`} className="flex items-center gap-1.5 font-semibold text-brand-600 dark:text-brand-200">
                  <Phone className="h-4 w-4" /> {b.phone}
                </a>
              </li>
            ))}
          </ul>
        )}

        <Link href="/login" className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-200">
          <ArrowLeft className="h-4 w-4" /> Back to sign in
        </Link>
      </div>
    </AuthShell>
  );
}
