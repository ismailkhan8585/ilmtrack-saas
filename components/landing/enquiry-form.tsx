"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import type { PublicBranch } from "@/lib/school";

const CLASSES = ["Playgroup", "Nursery", "Prep", ...Array.from({ length: 10 }, (_, i) => `Class ${i + 1}`)];

const field =
  "h-11 w-full rounded-xl border border-brand-900/15 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/30";

export function EnquiryForm({ branches }: { branches: PublicBranch[] }) {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setState("sending");
    const body = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch("/api/admissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) return setState("sent");
    const data = await res.json().catch(() => ({}));
    setError(typeof data.error === "string" ? data.error : "Something went wrong. Please call us instead.");
    setState("idle");
  }

  if (state === "sent") {
    return (
      <div className="flex flex-col items-center rounded-2xl bg-white/80 p-10 text-center shadow-sm backdrop-blur">
        <CheckCircle2 className="h-12 w-12 text-emerald-600" />
        <p className="mt-4 font-display text-xl font-bold">JazakAllah, we have your enquiry</p>
        <p className="mt-2 max-w-sm text-sm text-brand-900/75">Our admissions office will call you within one working day to arrange a visit.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-3 rounded-2xl bg-white/80 p-6 shadow-sm backdrop-blur sm:grid-cols-2">
      <p className="font-display text-lg font-bold sm:col-span-2">Request a call back</p>
      <input name="studentName" required minLength={2} placeholder="Child's name" className={field} aria-label="Child's name" />
      <input name="fatherName" placeholder="Father / guardian name" className={field} aria-label="Father or guardian name" />
      <input name="phone" required type="tel" placeholder="Phone, e.g. 0300 1234567" className={field} aria-label="Phone" />
      <select name="classApplied" className={field} aria-label="Class" defaultValue="">
        <option value="">Class applying for</option>
        {CLASSES.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <select name="branchId" required className={`${field} sm:col-span-2`} aria-label="Campus" defaultValue={branches.length === 1 ? branches[0].id : ""}>
        <option value="" disabled>
          Preferred campus
        </option>
        {branches.map((b) => (
          <option key={b.id} value={b.id}>
            {b.name}
            {b.city ? ` · ${b.city}` : ""}
          </option>
        ))}
      </select>
      <textarea name="message" rows={2} placeholder="Anything we should know? (optional)" className={`${field} h-auto py-2.5 sm:col-span-2`} aria-label="Message" />
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {error && <p className="text-sm font-medium text-red-700 sm:col-span-2">{error}</p>}
      <button
        type="submit"
        disabled={state === "sending"}
        className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-900 px-6 font-semibold text-white shadow-lg transition hover:bg-brand-800 disabled:opacity-60 sm:col-span-2"
      >
        <Send className="h-4 w-4" /> {state === "sending" ? "Sending…" : "Send enquiry"}
      </button>
    </form>
  );
}
