import { CalendarClock, ExternalLink, Notebook } from "lucide-react";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import type { PortalHomework } from "@/lib/student-portal";
import { cn, formatDate, toDateInputValue } from "@/lib/utils";

const day = (d: Date) => d.toISOString().slice(0, 10);

/** Diary for one student: what's due next, then the last few weeks. */
export function HomeworkView({ items }: { items: PortalHomework[] }) {
  if (items.length === 0) {
    return (
      <Card>
        <EmptyState icon={Notebook} title="No homework posted" description="When teachers post the daily diary it appears here." />
      </Card>
    );
  }

  const today = toDateInputValue();
  const upcoming = items.filter((h) => day(h.dueDate) >= today).sort((a, b) => +a.dueDate - +b.dueDate);
  const past = items.filter((h) => day(h.dueDate) < today);

  return (
    <div className="space-y-8">
      <section>
        <h2 className="mb-3 font-display text-lg font-semibold">Due next</h2>
        {upcoming.length === 0 ? (
          <p className="text-sm text-slate-500">Nothing due right now. 🎉</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {upcoming.map((h) => (
              <HomeworkCard key={h.id} h={h} highlight={day(h.dueDate) === today} />
            ))}
          </div>
        )}
      </section>
      {past.length > 0 && (
        <section>
          <h2 className="mb-3 font-display text-lg font-semibold text-slate-500">Earlier</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {past.map((h) => (
              <HomeworkCard key={h.id} h={h} muted />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function HomeworkCard({ h, highlight, muted }: { h: PortalHomework; highlight?: boolean; muted?: boolean }) {
  return (
    <Card className={cn("p-5", highlight && "ring-2 ring-gold-400", muted && "opacity-75")}>
      <div className="flex items-start justify-between gap-3">
        <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-400/10 dark:text-brand-200">
          {h.subject?.name ?? "General"}
        </span>
        <span className={cn("inline-flex items-center gap-1 text-xs font-medium", highlight ? "text-gold-700 dark:text-gold-300" : "text-slate-500")}>
          <CalendarClock className="h-3.5 w-3.5" />
          {highlight ? "Due today" : `Due ${formatDate(h.dueDate)}`}
        </span>
      </div>
      <p className="mt-3 font-semibold text-slate-900 dark:text-white">{h.title}</p>
      {h.details && <p className="mt-1.5 whitespace-pre-line text-sm text-slate-600 dark:text-slate-300">{h.details}</p>}
      <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
        <span>
          Given {formatDate(h.assignedOn)}
          {h.teacher ? ` · ${h.teacher.user.name}` : ""}
        </span>
        {h.attachmentUrl && (
          <a href={h.attachmentUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:underline">
            Attachment <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
    </Card>
  );
}
