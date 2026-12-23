import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { requireAdminScope } from "@/lib/server-data";
import { LedgerView } from "./ledger-view";

export default async function FeeLedgerPage() {
  const { scope } = await requireAdminScope();
  return (
    <PageWrapper>
      <PageHeader title="Fee ledger" description="Every fee bill and payment, most recently updated first." />
      <LedgerView showBranch={!scope.branchId} />
    </PageWrapper>
  );
}
