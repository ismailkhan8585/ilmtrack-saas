"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { VendorContactLinks } from "@/components/vendor/contact";
import { Button, type ButtonProps } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/** "Get this for your school": a short request form from the demo. */
export function LeadDialog({
  source,
  children = "Get this for your school",
  variant = "gold",
  size = "sm",
  className,
}: {
  source: string;
  children?: React.ReactNode;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setState("sending");
    const body = { ...Object.fromEntries(new FormData(e.currentTarget)), source };
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).catch(() => null);
    if (res?.ok) return setState("sent");
    const data = await res?.json().catch(() => ({}));
    setError(typeof data?.error === "string" ? data.error : "Something went wrong. Please try again.");
    setState("idle");
  }

  return (
    <>
      <Button type="button" variant={variant} size={size} className={className} onClick={() => setOpen(true)}>
        {children}
      </Button>
      <Dialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (!o && state === "sent") setState("idle");
        }}
      >
        <DialogContent className="max-h-[92vh] max-w-lg overflow-y-auto sm:max-w-lg">
          {state === "sent" ? (
            <div className="flex flex-col items-center py-6 text-center">
              <CheckCircle2 className="h-12 w-12 text-emerald-600" />
              <DialogTitle className="mt-4">Thank you, we&apos;ll be in touch</DialogTitle>
              <p className="mt-2 max-w-sm text-sm text-slate-500">
                We&apos;ll call you within one working day to set up your school&apos;s own portal with your campuses, classes and fees.
              </p>
              <p className="mt-4 text-sm text-slate-500">Can&apos;t wait? Reach us directly:</p>
              <VendorContactLinks className="mt-2 justify-center" />
              <Button className="mt-6" onClick={() => setOpen(false)}>
                Keep exploring the demo
              </Button>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Get this portal for your school</DialogTitle>
                <p className="text-sm text-slate-500">
                  Your own private portal with your school&apos;s name, campuses and data. Leave your details and we&apos;ll call you.
                </p>
              </DialogHeader>
              <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label required>Your name</Label>
                  <Input name="name" required minLength={2} className="mt-1.5" autoComplete="name" />
                </div>
                <div>
                  <Label required>Phone / WhatsApp</Label>
                  <Input name="phone" type="tel" required placeholder="0300 1234567" className="mt-1.5" autoComplete="tel" />
                </div>
                <div className="sm:col-span-2">
                  <Label required>School name</Label>
                  <Input name="schoolName" required minLength={2} className="mt-1.5" autoComplete="organization" />
                </div>
                <div>
                  <Label>City</Label>
                  <Input name="city" className="mt-1.5" />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input name="email" type="email" className="mt-1.5" autoComplete="email" />
                </div>
                <div>
                  <Label>Campuses</Label>
                  <Input name="campuses" type="number" min={1} placeholder="e.g. 3" className="mt-1.5" />
                </div>
                <div>
                  <Label>Students (approx.)</Label>
                  <Input name="students" type="number" min={1} placeholder="e.g. 1200" className="mt-1.5" />
                </div>
                <div className="sm:col-span-2">
                  <Label>Anything else?</Label>
                  <textarea
                    name="message"
                    rows={2}
                    className="mt-1.5 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-gray-600 dark:bg-slate-900"
                    placeholder="e.g. We want to move our fee records off Excel"
                  />
                </div>
                <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
                {error && <p className="text-sm font-medium text-red-600 sm:col-span-2">{error}</p>}
                <Button type="submit" className="sm:col-span-2" loading={state === "sending"}>
                  <Send className="h-4 w-4" /> Request a call back
                </Button>
              </form>
              <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Prefer to talk now?</p>
                <VendorContactLinks className="mt-2" />
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
