import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { FeeCollectionForm } from "./fee-collection-form";

export default function FeeCollectPage() {
  return (
    <PageWrapper>
      <PageHeader
        title="Fee Collection"
        description="Search student, review dues, and collect payment"
      />
      <FeeCollectionForm />
    </PageWrapper>
  );
}
