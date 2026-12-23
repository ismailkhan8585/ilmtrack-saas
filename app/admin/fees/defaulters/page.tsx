import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { requireAdminScope } from "@/lib/server-data";
import { DefaultersList } from "./defaulters-list";

export default async function DefaultersPage() {
  const { scope } = await requireAdminScope();
  return (
    <PageWrapper>
      <PageHeader
        title="Fee defaulters"
        description="Students with outstanding dues, largest first. Send a polite WhatsApp reminder or collect on the spot."
      />
      <DefaultersList showBranch={!scope.branchId} />
    </PageWrapper>
  );
}
