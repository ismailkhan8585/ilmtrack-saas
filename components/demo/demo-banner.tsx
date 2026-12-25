"use client";

import { signOut } from "next-auth/react";
import Link from "next/link";
import { MessageCircle, RefreshCw, Sparkles } from "lucide-react";
import { VENDOR } from "@/lib/vendor";
import { LeadDialog } from "./lead-dialog";

const pill =
  "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-white/25 px-2.5 text-xs font-semibold transition hover:bg-white/10 sm:px-3";

/** Thin strip shown on every page of the public demo. One line on phones. */
export function DemoBanner({ signedIn = false, source }: { signedIn?: boolean; source: string }) {
  return (
    <div className="relative z-10 flex items-center justify-between gap-2 bg-gradient-to-r from-brand-900 via-brand-800 to-brand-900 px-3 py-2 text-xs text-white sm:flex-wrap sm:justify-center sm:gap-x-4 sm:px-4 sm:text-center sm:text-sm">
      <span className="inline-flex items-center gap-1.5">
        <Sparkles className="h-4 w-4 shrink-0 text-gold-300" />
        <span>
          <strong className="whitespace-nowrap font-semibold">Live demo</strong>
          <span className="hidden text-white/75 sm:inline"> · Al-Noor is a sample school. Try anything; all changes reset every night.</span>
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        {signedIn && (
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className={pill}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>
              <span className="hidden sm:inline">Try another </span>
              <span className="max-sm:capitalize">role</span>
            </span>
          </button>
        )}
        <a
          href={VENDOR.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={pill}
          aria-label={`WhatsApp ${VENDOR.phoneDisplay}`}
          title={`WhatsApp ${VENDOR.phoneDisplay}`}
        >
          <MessageCircle className="h-3.5 w-3.5 text-gold-300" />
          <span className="hidden sm:inline">{VENDOR.phoneDisplay}</span>
        </a>
        {!signedIn && (
          <Link href={VENDOR.productPath} className="hidden text-xs font-semibold underline-offset-4 hover:underline md:inline">
            About the software
          </Link>
        )}
        <LeadDialog source={source} className="h-8 text-xs">
          <span>
            Get this<span className="hidden sm:inline"> for your school</span>
          </span>
        </LeadDialog>
      </span>
    </div>
  );
}
