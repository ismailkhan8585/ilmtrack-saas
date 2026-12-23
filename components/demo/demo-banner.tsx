"use client";

import { signOut } from "next-auth/react";
import Link from "next/link";
import { MessageCircle, RefreshCw, Sparkles } from "lucide-react";
import { VENDOR } from "@/lib/vendor";
import { LeadDialog } from "./lead-dialog";

/** Thin strip shown on every page of the public demo. */
export function DemoBanner({ signedIn = false, source }: { signedIn?: boolean; source: string }) {
  return (
    <div className="relative z-40 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 bg-gradient-to-r from-brand-900 via-brand-800 to-brand-900 px-4 py-2 text-center text-xs text-white sm:text-sm">
      <span className="inline-flex items-center gap-1.5">
        <Sparkles className="h-4 w-4 shrink-0 text-gold-300" />
        <span>
          <strong className="font-semibold">Live demo</strong>
          <span className="text-white/75"> · Al-Noor is a sample school. Try anything; all changes reset every night.</span>
        </span>
      </span>
      <span className="flex items-center gap-2">
        {signedIn && (
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/25 px-3 text-xs font-semibold transition hover:bg-white/10"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Try another role
          </button>
        )}
        <a
          href={VENDOR.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/25 px-3 text-xs font-semibold transition hover:bg-white/10"
          title={`WhatsApp ${VENDOR.phoneDisplay}`}
        >
          <MessageCircle className="h-3.5 w-3.5 text-gold-300" /> {VENDOR.phoneDisplay}
        </a>
        {!signedIn && (
          <Link href={VENDOR.productPath} className="hidden text-xs font-semibold underline-offset-4 hover:underline md:inline">
            About the software
          </Link>
        )}
        <LeadDialog source={source} className="h-8 text-xs" />
      </span>
    </div>
  );
}
