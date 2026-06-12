"use client";

import { useState } from "react";
import { UserRole } from "@prisma/client";
import { Sidebar } from "@/components/shared/sidebar";
import { Navbar } from "@/components/shared/navbar";

export function DashboardShell({
  children,
  role,
  user,
  schoolName,
  plan,
  breadcrumbs,
}: {
  children: React.ReactNode;
  role: UserRole;
  user: { name: string; email: string; photo?: string | null };
  schoolName?: string;
  plan?: string;
  breadcrumbs?: { label: string; href?: string }[];
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-surface-secondary dark:bg-slate-950">
      <Sidebar
        role={role}
        schoolName={schoolName}
        plan={plan}
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Navbar
          breadcrumbs={breadcrumbs}
          user={user}
          onMenuClick={() => setMobileOpen(true)}
        />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
