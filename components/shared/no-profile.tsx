import { UserX } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";

/** Signed-in user whose role record (teacher/student) is missing. */
export function NoProfile({ what }: { what: string }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900">
      <EmptyState
        icon={UserX}
        title={`No ${what} profile linked`}
        description={`Your login isn't linked to a ${what} record yet. Please ask the school office to link it, then sign in again.`}
      />
    </div>
  );
}
