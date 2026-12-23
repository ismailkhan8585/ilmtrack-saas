import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="hero-mesh relative flex min-h-screen flex-col items-center justify-center overflow-hidden p-6 text-center text-white">
      <div className="bg-dots-dark pointer-events-none absolute inset-0 opacity-40" />
      <div className="relative">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-inset ring-white/20">
          <Compass className="h-8 w-8 text-gold-300" />
        </span>
        <p className="text-gradient-gold mt-6 font-display text-7xl font-extrabold">404</p>
        <h1 className="mt-2 font-display text-2xl font-semibold">This page wandered off</h1>
        <p className="mt-2 text-white/70">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className="inline-flex h-11 items-center rounded-xl bg-gradient-to-b from-gold-400 to-gold-500 px-5 text-sm font-semibold text-brand-900">
            Go to homepage
          </Link>
          <Link href="/dashboard" className="inline-flex h-11 items-center rounded-xl border border-white/25 px-5 text-sm font-semibold text-white hover:bg-white/10">
            My dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
