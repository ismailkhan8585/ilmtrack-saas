"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { toast } from "sonner";
import { Building2, Check, ChevronsUpDown, Layers, Loader2, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

export type SwitcherBranch = {
  id: string;
  name: string;
  code: string;
  city: string | null;
  isActive: boolean;
};

const ALL = "all";

/**
 * Owner: pick one branch or "All branches". Branch-bound staff see a static
 * chip with their branch name instead.
 */
export function BranchSwitcher({
  branches,
  activeBranchId,
  canSwitch,
  className,
}: {
  branches: SwitcherBranch[];
  activeBranchId: string | null;
  canSwitch: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [saving, setSaving] = useState(false);
  const active = branches.find((b) => b.id === activeBranchId);

  const label = active ? active.name : canSwitch ? "All branches" : "—";
  const sub = active ? active.city ?? active.code : canSwitch ? `${branches.length} campuses` : "";

  if (!canSwitch) {
    return (
      <div
        className={cn(
          "flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900",
          className
        )}
      >
        <MapPin className="h-4 w-4 shrink-0 text-gold-600" aria-hidden />
        <span className="truncate font-semibold text-slate-800 dark:text-slate-100">{label}</span>
      </div>
    );
  }

  async function select(id: string) {
    if (id === (activeBranchId ?? ALL)) return;
    setSaving(true);
    const res = await fetch("/api/branch-scope", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ branchId: id }),
    });
    setSaving(false);
    if (!res.ok) {
      toast.error("Could not switch branch");
      return;
    }
    const name = id === ALL ? "All branches" : branches.find((b) => b.id === id)?.name;
    toast.success(`Now viewing ${name}`);
    startTransition(() => router.refresh());
  }

  const busy = saving || pending;

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className={cn(
            "group flex min-w-0 items-center gap-2.5 rounded-xl border border-slate-200 bg-white py-1.5 pl-2 pr-2.5 text-left shadow-sm transition hover:border-slate-300 hover:shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600",
            className
          )}
          aria-label="Switch branch"
        >
          <span
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
              active
                ? "bg-brand-500 text-white dark:bg-brand-300 dark:text-brand-950"
                : "bg-gradient-to-br from-gold-400 to-gold-500 text-brand-900"
            )}
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : active ? (
              <Building2 className="h-4 w-4" />
            ) : (
              <Layers className="h-4 w-4" />
            )}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold leading-tight text-slate-900 dark:text-white">
              {label}
            </span>
            <span className="block truncate text-[11px] leading-tight text-slate-500 dark:text-slate-400">
              {sub}
            </span>
          </span>
          <ChevronsUpDown className="ml-1 h-4 w-4 shrink-0 text-slate-400" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={8}
          className="z-50 w-72 rounded-2xl border border-slate-200 bg-white p-1.5 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        >
          <DropdownMenu.Label className="px-2.5 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Viewing
          </DropdownMenu.Label>
          <SwitcherItem
            selected={!activeBranchId}
            onSelect={() => select(ALL)}
            icon={<Layers className="h-4 w-4" />}
            title="All branches"
            subtitle="Consolidated view across campuses"
          />
          <DropdownMenu.Separator className="my-1.5 h-px bg-slate-100 dark:bg-slate-800" />
          {branches.map((b) => (
            <SwitcherItem
              key={b.id}
              selected={b.id === activeBranchId}
              onSelect={() => select(b.id)}
              icon={<Building2 className="h-4 w-4" />}
              title={b.name}
              subtitle={[b.code, b.city].filter(Boolean).join(" · ") + (b.isActive ? "" : " · Inactive")}
              muted={!b.isActive}
            />
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

function SwitcherItem({
  selected,
  onSelect,
  icon,
  title,
  subtitle,
  muted,
}: {
  selected: boolean;
  onSelect: () => void;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  muted?: boolean;
}) {
  return (
    <DropdownMenu.Item
      onSelect={onSelect}
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-sm outline-none data-[highlighted]:bg-slate-100 dark:data-[highlighted]:bg-slate-800",
        muted && "opacity-60"
      )}
    >
      <span
        className={cn(
          "flex h-8 w-8 items-center justify-center rounded-lg",
          selected
            ? "bg-brand-500 text-white dark:bg-brand-300 dark:text-brand-950"
            : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
        )}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{title}</span>
        <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{subtitle}</span>
      </span>
      {selected && <Check className="h-4 w-4 text-gold-600" />}
    </DropdownMenu.Item>
  );
}
