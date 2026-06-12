import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { FeeReportView } from "./fee-report-view";

export default function FeeReportPage() {
  return (
    <PageWrapper>
      <PageHeader title="Fee Reports" description="Collection analytics and transaction history" />
      <FeeReportView />
    </PageWrapper>
  );
}
