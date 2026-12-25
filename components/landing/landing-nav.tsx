"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LogIn, Menu, X } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DemoBanner } from "@/components/demo/demo-banner";

const LINKS = [
  { href: "#campuses", label: "Campuses" },
  { href: "#why-us", label: "Why us" },
  { href: "#portals", label: "Parent portal" },
  { href: "#admissions", label: "Admissions" },
  { href: "#faq", label: "FAQ" },
];

export function LandingNav({ schoolName, tagline, demo = false }: { schoolName: string; tagline?: string | null; demo?: boolean }) {
  const loginLabel = demo ? "Live demo" : "Portal login";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed top-0 z-50 w-full transition-all duration-300",
        scrolled || open ? "border-b border-white/10 bg-brand-950/90 shadow-lg backdrop-blur-xl" : "bg-transparent"
      )}
    >
      {demo && <DemoBanner source="website" />}
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:gap-6 sm:px-6 max-lg:h-16">
        <Logo light name={schoolName} subtitle={tagline ?? undefined} />
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="text-sm font-medium text-white/80 transition hover:text-gold-300">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <Button variant="ghost" className="text-white hover:bg-white/10 hover:text-white" asChild>
            <Link href="/login">
              <LogIn className="h-4 w-4" /> {loginLabel}
            </Link>
          </Button>
          <Button variant="gold" asChild>
            <a href="#admissions">Apply for admission</a>
          </Button>
        </div>
        <button type="button" className="shrink-0 rounded-lg p-2 text-white lg:hidden" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav className="max-h-[calc(100dvh-8rem)] overflow-y-auto border-t border-white/10 px-4 pb-6 pt-2 sm:px-6 lg:hidden" aria-label="Mobile">
          <ul className="flex flex-col">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={() => setOpen(false)} className="block py-3 text-white/90">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button variant="outline" className="border-white/20 bg-transparent text-white" asChild>
              <Link href="/login">{loginLabel}</Link>
            </Button>
            <Button variant="gold" asChild>
              <a href="#admissions" onClick={() => setOpen(false)}>
                Apply now
              </a>
            </Button>
          </div>
        </nav>
      )}
    </header>
  );
}
