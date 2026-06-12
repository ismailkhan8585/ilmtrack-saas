import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { DefaultersList } from "./defaulters-list";

export default function DefaultersPage() {
  return (
    <PageWrapper>
      <PageHeader
        title="Fee Defaulters"
        description="Students with outstanding fee payments"
      />
      <DefaultersList />
    </PageWrapper>
  );
}
