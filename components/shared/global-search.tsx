"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Search } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

type Hit = {
  id: string;
  studentId: string;
  name: string;
  fatherName: string | null;
  photo: string | null;
  class: { name: string } | null;
  section: { name: string } | null;
  branch: { name: string } | null;
};

/** Student finder in the top bar. Ctrl/⌘ + K focuses it. */
export function GlobalSearch({ showBranch }: { showBranch?: boolean }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cursor, setCursor] = useState(0);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    function onClick(e: MouseEvent) {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, []);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return;
    const controller = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/students/search?q=${encodeURIComponent(term)}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        setHits(data.students ?? []);
        setCursor(0);
        setOpen(true);
      } catch {
        /* aborted */
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [q]);

  function go(hit: Hit) {
    setOpen(false);
    setQ("");
    setHits([]);
    router.push(`/admin/students/${hit.id}`);
  }

  const showResults = open && q.trim().length >= 2;

  return (
    <div ref={boxRef} className="relative w-full max-w-md">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        ref={inputRef}
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          if (e.target.value.trim().length < 2) setHits([]);
        }}
        onFocus={() => hits.length && setOpen(true)}
        onKeyDown={(e) => {
          if (!showResults || hits.length === 0) return;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setCursor((c) => (c + 1) % hits.length);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setCursor((c) => (c - 1 + hits.length) % hits.length);
          } else if (e.key === "Enter") {
            e.preventDefault();
            go(hits[cursor]);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
        placeholder="Search students by name, admission no. or phone"
        aria-label="Search students"
        className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-16 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-brand-300 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-800/60 dark:text-white dark:focus:border-slate-500 dark:focus:ring-slate-800"
      />
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
        ) : (
          <kbd className="hidden rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-sans text-[10px] font-semibold text-slate-500 sm:inline dark:border-slate-600 dark:bg-slate-900">
            Ctrl K
          </kbd>
        )}
      </span>

      {showResults && (
        <div className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
          {hits.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-slate-500">
              {loading ? "Searching…" : "No matching students"}
            </p>
          ) : (
            <ul className="max-h-80 overflow-y-auto p-1.5">
              {hits.map((h, i) => (
                <li key={h.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setCursor(i)}
                    onClick={() => go(h)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left",
                      i === cursor && "bg-slate-100 dark:bg-slate-800"
                    )}
                  >
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={h.photo ?? undefined} />
                      <AvatarFallback name={h.name} />
                    </Avatar>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {h.name}
                      </span>
                      <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                        {h.studentId}
                        {h.class ? ` · ${h.class.name}` : ""}
                        {h.section ? ` ${h.section.name}` : ""}
                        {h.fatherName ? ` · s/o ${h.fatherName}` : ""}
                      </span>
                    </span>
                    {showBranch && h.branch && (
                      <span className="shrink-0 rounded-full bg-gold-50 px-2 py-0.5 text-[11px] font-semibold text-gold-700 dark:bg-gold-500/10 dark:text-gold-300">
                        {h.branch.name}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
