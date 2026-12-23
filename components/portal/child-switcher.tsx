"use client";

import { usePathname, useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { rememberChild } from "@/lib/client-storage";

type Child = { id: string; name: string; photo: string | null; class: { name: string } | null };

/** Pills to switch between a parent's children; the choice is remembered. */
export function ChildSwitcher({ items, selectedId }: { items: Child[]; selectedId: string }) {
  const router = useRouter();
  const pathname = usePathname();
  if (items.length <= 1) return null;

  function pick(id: string) {
    rememberChild(id);
    router.push(`${pathname}?child=${id}`);
  }

  return (
    <div className="mb-6 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Choose child">
      {items.map((c) => {
        const active = c.id === selectedId;
        return (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => pick(c.id)}
            className={cn(
              "flex shrink-0 items-center gap-2.5 rounded-2xl border py-1.5 pl-1.5 pr-4 text-left transition",
              active
                ? "border-brand-500 bg-brand-500 text-white shadow-md dark:border-brand-300 dark:bg-brand-300 dark:text-brand-950"
                : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            )}
          >
            <Avatar className="h-8 w-8">
              <AvatarImage src={c.photo ?? undefined} />
              <AvatarFallback name={c.name} className="text-xs" />
            </Avatar>
            <span>
              <span className="block text-sm font-semibold leading-tight">{c.name.split(" ")[0]}</span>
              <span className={cn("block text-xs", active ? "opacity-80" : "text-slate-500")}>{c.class?.name ?? "—"}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
