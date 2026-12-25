"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell, Megaphone } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { setStoredValue, useStoredValue } from "@/lib/client-storage";

type Notice = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  branch: { name: string } | null;
};

const SEEN_KEY = "ilm_notices_seen_at";

/** Latest notices for the signed-in user, with an unread dot. */
export function NoticeBell({ viewAllHref }: { viewAllHref: string }) {
  const [open, setOpen] = useState(false);
  const [notices, setNotices] = useState<Notice[] | null>(null);
  const storedSeenAt = Number(useStoredValue(SEEN_KEY) ?? 0);
  // While the panel is open, keep showing what was new when it opened.
  const [openedSeenAt, setOpenedSeenAt] = useState<number | null>(null);
  const seenAt = open && openedSeenAt !== null ? openedSeenAt : storedSeenAt;
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/notices?take=6")
      .then((r) => (r.ok ? r.json() : { notices: [] }))
      .then((d) => setNotices(d.notices ?? []))
      .catch(() => setNotices([]));

    function onClick(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, []);

  const unread = (notices ?? []).filter((n) => new Date(n.createdAt).getTime() > seenAt).length;

  function toggle() {
    const next = !open;
    setOpen(next);
    if (next) {
      setOpenedSeenAt(storedSeenAt);
      setStoredValue(SEEN_KEY, String(Date.now()));
    }
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={toggle}
        className="relative rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
        aria-label={unread ? `${unread} new notices` : "Notices"}
      >
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute right-1.5 top-1.5 flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-400 opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-gold-500 ring-2 ring-white dark:ring-slate-900" />
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-[22rem] overflow-hidden max-sm:fixed max-sm:inset-x-3 max-sm:top-14 max-sm:w-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
            <p className="font-display font-semibold text-slate-900 dark:text-white">Notice board</p>
            <Link
              href={viewAllHref}
              onClick={() => setOpen(false)}
              className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-200"
            >
              View all
            </Link>
          </div>
          {notices === null ? (
            <p className="px-4 py-8 text-center text-sm text-slate-500">Loading…</p>
          ) : notices.length === 0 ? (
            <div className="flex flex-col items-center px-4 py-8 text-center">
              <Megaphone className="h-8 w-8 text-slate-300" />
              <p className="mt-2 text-sm text-slate-500">No notices yet</p>
            </div>
          ) : (
            <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
              {notices.map((n) => {
                const fresh = new Date(n.createdAt).getTime() > seenAt;
                return (
                  <li key={n.id} className="px-4 py-3">
                    <div className="flex items-start gap-2">
                      {fresh && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gold-500" />}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{n.title}</p>
                        <p className="mt-0.5 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{n.body}</p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                          {" · "}
                          {n.branch?.name ?? "All branches"}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
