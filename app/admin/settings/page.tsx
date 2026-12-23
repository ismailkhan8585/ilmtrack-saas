import { redirect } from "next/navigation";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { prisma } from "@/lib/prisma";
import { roleLabels } from "@/lib/routes";
import { requireAdminScope } from "@/lib/server-data";
import { BranchContactForm, InstitutionForm } from "./settings-form";

export default async function SettingsPage() {
  const { scope, session } = await requireAdminScope();

  const [school, branch, branchCount] = await Promise.all([
    prisma.school.findUnique({
      where: { id: scope.schoolId },
      select: { name: true, tagline: true, address: true, phone: true, email: true, website: true, logo: true },
    }),
    scope.branchId
      ? prisma.branch.findUnique({
          where: { id: scope.branchId },
          select: { id: true, name: true, code: true, city: true, address: true, phone: true, email: true, principalName: true },
        })
      : Promise.resolve(null),
    prisma.branch.count({ where: { schoolId: scope.schoolId, isActive: true } }),
  ]);
  if (!school) redirect("/login");

  return (
    <PageWrapper>
      <PageHeader title="Settings" description={scope.isOwner ? "Your institution's public profile and campus details." : "Your campus details and account."} />
      <div className="grid items-start gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          {scope.isOwner && <InstitutionForm school={school} />}
          {branch ? (
            <BranchContactForm branch={branch} />
          ) : (
            <p className="rounded-2xl border border-dashed border-slate-300 p-5 text-sm text-slate-500 dark:border-slate-700">
              Switch to a campus in the top bar to edit its contact details, or manage all campuses from the Branches page.
            </p>
          )}
        </div>
        <aside className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900/80">
          <h2 className="font-display font-semibold">Your account</h2>
          <dl className="space-y-3 text-sm">
            <Item label="Name" value={session.user.name ?? "—"} />
            <Item label="Email" value={session.user.email ?? "—"} />
            <Item label="Role" value={roleLabels[session.user.role]} />
            <Item label="Access" value={scope.isOwner ? `All ${branchCount} active campuses` : branch?.name ?? "—"} />
          </dl>
        </aside>
      </div>
    </PageWrapper>
  );
}

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="font-medium text-slate-900 dark:text-white">{value}</dd>
    </div>
  );
}
