import { Users } from "lucide-react";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { EmptyState } from "@/components/shared/empty-state";
import { ChildSwitcher } from "@/components/portal/child-switcher";
import { StudentHero } from "@/components/portal/student-hero";
import { getParentView, type PortalStudent } from "@/lib/student-portal";
import { requirePageScope } from "@/lib/server-data";

/**
 * Resolves the parent's selected child and renders the common page frame.
 * `render` receives the child to show.
 */
export async function ParentFrame({
  requested,
  greeting,
  render,
}: {
  requested?: string;
  greeting?: (parentFirstName: string) => string;
  render: (child: PortalStudent, query: string) => Promise<React.ReactNode> | React.ReactNode;
}) {
  const { session, scope } = await requirePageScope();
  const { children, selected } = await getParentView(session.user.id, scope.schoolId, requested);

  if (!selected) {
    return (
      <PageWrapper>
        <div className="rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900">
          <EmptyState
            icon={Users}
            title="No children linked yet"
            description="Your account isn't linked to a student yet. Please contact the campus office to link your child's admission record."
          />
        </div>
      </PageWrapper>
    );
  }

  const query = children.length > 1 ? `?child=${selected.id}` : "";
  return (
    <PageWrapper>
      <ChildSwitcher items={children} selectedId={selected.id} />
      <StudentHero student={selected} greeting={greeting?.(session.user.name.split(" ")[0])} />
      {await render(selected, query)}
    </PageWrapper>
  );
}
