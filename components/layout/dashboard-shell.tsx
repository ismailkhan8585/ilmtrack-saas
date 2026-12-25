"use client";

import { useEffect, useState } from "react";
import type { UserRole } from "@prisma/client";
import { Sidebar } from "@/components/shared/sidebar";
import { Navbar, type BranchContext } from "@/components/shared/navbar";
import { setStoredValue, useStoredValue } from "@/lib/client-storage";
import { BottomNav } from "@/components/layout/bottom-nav";
import { DemoBanner } from "@/components/demo/demo-banner";

const COLLAPSE_KEY = "ilm_sidebar_collapsed";

export function DashboardShell({
  children,
  role,
  user,
  schoolName,
  branchLabel,
  branchContext,
  demo = false,
}: {
  children: React.ReactNode;
  role: UserRole;
  user: { name: string; email: string; photo?: string | null };
  schoolName: string;
  /** Shown in the sidebar footer, e.g. "DHA Campus" or "All branches". */
  branchLabel?: string | null;
  /** Admin portal only: drives the branch switcher. */
  branchContext?: BranchContext;
  /** Public demo: show the demo banner above the top bar. */
  demo?: boolean;
}) {
  const collapsed = useStoredValue(COLLAPSE_KEY) === "1";
  const [mobileOpen, setMobileOpen] = useState(false);

  // Stop the page behind the open menu from scrolling.
  useEffect(() => {
    if (!mobileOpen) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  function toggle() {
    setStoredValue(COLLAPSE_KEY, collapsed ? "0" : "1");
  }

  return (
    <div className="flex min-h-screen bg-surface-secondary dark:bg-[#070c17]">
      <Sidebar
        role={role}
        schoolName={schoolName}
        branchLabel={branchLabel}
        collapsed={collapsed}
        onToggle={toggle}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        {demo && <DemoBanner signedIn source={`portal:${role}`} />}
        <Navbar
          role={role}
          user={user}
          schoolName={schoolName}
          branchContext={branchContext}
          onMenuClick={() => setMobileOpen(true)}
        />
        <main className="flex flex-1 flex-col pb-[var(--bottom-nav)]">{children}</main>
      </div>
      <BottomNav role={role} onMenuClick={() => setMobileOpen(true)} />
    </div>
  );
}
