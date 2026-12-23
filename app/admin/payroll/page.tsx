import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { requireAdminScope } from "@/lib/server-data";
import { PayrollManager } from "./payroll-manager";

export default async function PayrollPage() {
  const { scope } = await requireAdminScope();
  return (
    <PageWrapper>
      <PageHeader title="Payroll" description="Generate each month's salary slips, adjust bonuses or deductions, then mark them paid." />
      <PayrollManager showBranch={!scope.branchId} />
    </PageWrapper>
  );
}
