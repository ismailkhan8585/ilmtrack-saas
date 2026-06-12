import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { LedgerView } from "./ledger-view";

export default function FeeLedgerPage() {
  return (
    <PageWrapper>
      <PageHeader title="Fee Ledger" description="Complete transaction history" />
      <LedgerView />
    </PageWrapper>
  );
}
