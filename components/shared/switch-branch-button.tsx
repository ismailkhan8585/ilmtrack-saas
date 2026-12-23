"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/** Owner shortcut: jump the whole portal into one branch (optionally a page). */
export function SwitchBranchButton({
  branchId,
  href,
  children = "Open",
  className,
}: {
  branchId: string;
  href?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [pending, startTransition] = useTransition();

  async function go() {
    setBusy(true);
    const res = await fetch("/api/branch-scope", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ branchId }),
    });
    setBusy(false);
    if (!res.ok) {
      toast.error("Could not switch branch");
      return;
    }
    startTransition(() => {
      if (href) router.push(href);
      router.refresh();
    });
  }

  const loading = busy || pending;

  return (
    <button
      type="button"
      onClick={go}
      disabled={loading}
      className={cn(
        "inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-600 transition hover:bg-brand-50 disabled:opacity-60 dark:text-brand-200 dark:hover:bg-slate-800",
        className
      )}
    >
      {children}
      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ArrowRight className="h-3.5 w-3.5" />}
    </button>
  );
}
