import { Megaphone, Trash2 } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";

export type NoticeItem = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  targetRole: string | null;
  branch: { name: string } | null;
};

const AUDIENCE: Record<string, string> = {
  PARENT: "Parents",
  STUDENT: "Students",
  TEACHER: "Teachers",
  BRANCH_ADMIN: "Branch admins",
  OWNER: "Owner",
};

function isNew(createdAt: string) {
  return Date.now() - new Date(createdAt).getTime() < 3 * 86_400_000;
}

export function NoticeCard({ notice, onDelete }: { notice: NoticeItem; onDelete?: () => void }) {
  return (
    <article className="group relative rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card transition hover:shadow-card-hover dark:border-slate-800 dark:bg-slate-900/80">
      <div className="flex items-start gap-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-50 text-gold-600 dark:bg-gold-500/10 dark:text-gold-300">
          <Megaphone className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">{notice.title}</h3>
            {isNew(notice.createdAt) && (
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                New
              </span>
            )}
          </div>
          <p className="mt-0.5 flex flex-wrap gap-x-2 text-xs text-slate-500">
            <span>{formatDate(notice.createdAt)}</span>
            <span aria-hidden>·</span>
            <span>{notice.branch?.name ?? "All campuses"}</span>
            <span aria-hidden>·</span>
            <span>{notice.targetRole ? AUDIENCE[notice.targetRole] ?? notice.targetRole : "Everyone"}</span>
          </p>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-300">{notice.body}</p>
        </div>
      </div>
      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete ${notice.title}`}
          className={cn(
            "absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 opacity-0 transition [@media(hover:none)]:opacity-100 hover:bg-red-50 hover:text-red-600 focus:opacity-100 group-hover:opacity-100 dark:hover:bg-red-500/10"
          )}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </article>
  );
}
