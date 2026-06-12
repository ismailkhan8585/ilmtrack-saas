"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const faqs = [
  {
    q: "Is IlmTrack suitable for madrassas and tuition centers?",
    a: "Yes! IlmTrack is designed for all types of educational institutions in Pakistan — schools, madrassas, and tuition academies.",
  },
  {
    q: "Can parents view their child's fees and results?",
    a: "Absolutely. Parents get a dedicated portal to view fees, attendance, results, and school notices.",
  },
  {
    q: "Do you support JazzCash and EasyPaisa?",
    a: "Payment gateway integration for JazzCash and EasyPaisa is available on Standard and Premium plans.",
  },
  {
    q: "Is my school data secure?",
    a: "Yes. We use encrypted connections, role-based access, audit logs, and secure cloud storage for all files.",
  },
];

export function FAQ() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <section id="faq" className="bg-surface-secondary py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-3xl px-6">
        <h2 className="text-center font-display text-3xl font-bold">Frequently Asked Questions</h2>
        <Accordion.Root type="single" collapsible className="mt-12 space-y-3">
          {faqs.map((faq, i) => (
            <Accordion.Item
              key={faq.q}
              value={`item-${i}`}
              className="overflow-hidden rounded-xl border bg-white"
            >
              <Accordion.Header>
                <Accordion.Trigger className="group flex w-full items-center justify-between px-6 py-4 text-left font-medium hover:bg-gray-50">
                  {faq.q}
                  <ChevronDown className="h-5 w-5 transition-transform group-data-[state=open]:rotate-180" />
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                <p className="px-6 pb-4 text-gray-600">{faq.a}</p>
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </div>
    </section>
  );
}
