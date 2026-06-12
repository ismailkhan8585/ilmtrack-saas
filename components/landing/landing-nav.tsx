"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

export function LandingNav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed top-0 z-50 w-full border-b border-white/10 bg-brand-500/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Logo light />
        <nav className="hidden items-center gap-8 md:flex">
          {["Features", "Pricing", "FAQ"].map((item) => (
            <Link
              key={item}
              href={`#${item.toLowerCase()}`}
              className="text-sm text-white transition-colors hover:text-white"
            >
              {item}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <Button variant="ghost" className="text-white hover:bg-white/10" asChild>
            <Link href="/login">Sign In</Link>
          </Button>
          <Button variant="gold" asChild>
            <Link href="/login">Start Free Trial</Link>
          </Button>
        </div>
        <button
          type="button"
          className="text-white md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Menu"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="border-t border-white/10 bg-brand-600 p-4 md:hidden">
          <nav className="flex flex-col gap-4">
            <Link href="#features" className="text-white" onClick={() => setOpen(false)}>
              Features
            </Link>
            <Link href="#pricing" className="text-white" onClick={() => setOpen(false)}>
              Pricing
            </Link>
            <Button variant="gold" asChild className="w-full">
              <Link href="/login">Start Free Trial</Link>
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
}
