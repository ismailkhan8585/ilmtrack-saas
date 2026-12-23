"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    q: "Do all campuses follow the same curriculum?",
    a: "Yes. Every campus uses the same syllabus, assessment calendar and grading policy, so standards are identical wherever your child studies.",
  },
  {
    q: "Can my child move to another campus?",
    a: "Absolutely. Transfers between our campuses are simple — your child's record, results and fee history move with them.",
  },
  {
    q: "How do I log in to the parent portal?",
    a: "The campus office creates your login when your child is admitted. Use the email and password they share with you on the Portal login page. You can see all your children from one account, even across campuses.",
  },
  {
    q: "What can I see in the parent portal?",
    a: "Daily attendance, exam results with downloadable report cards, your fee history and dues, and announcements from the school and your child's campus.",
  },
  {
    q: "How do I pay fees?",
    a: "Fees can be paid at the campus accounts office by cash, JazzCash, EasyPaisa or bank transfer. Every payment gets a printable receipt and shows up in the portal straight away.",
  },
  {
    q: "Is my family's information safe?",
    a: "Yes. Each person only sees what they're allowed to: parents see their own children, teachers see their own classes, and every change is logged.",
  },
];

export function FAQ() {
  return (
    <section id="faq" className="scroll-mt-20 bg-slate-50 py-24 dark:bg-slate-900/40">
      <div className="mx-auto max-w-3xl px-6">
        <p className="text-center text-sm font-semibold uppercase tracking-[0.18em] text-gold-600">FAQ</p>
        <h2 className="mt-3 text-center font-display text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">Questions parents ask us</h2>
        <Accordion.Root type="single" collapsible className="mt-12 space-y-3">
          {faqs.map((faq, i) => (
            <Accordion.Item
              key={faq.q}
              value={`item-${i}`}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition data-[state=open]:shadow-card dark:border-slate-800 dark:bg-slate-900"
            >
              <Accordion.Header>
                <Accordion.Trigger className="group flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-semibold text-slate-900 hover:bg-slate-50 dark:text-white dark:hover:bg-slate-800/60">
                  {faq.q}
                  <ChevronDown className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-data-[state=open]:rotate-180" />
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                <p className="px-6 pb-5 leading-relaxed text-slate-600 dark:text-slate-400">{faq.a}</p>
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </div>
    </section>
  );
}
