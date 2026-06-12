import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { NoticesList } from "@/components/notices/notices-list";

export default function StudentNoticesPage() {
  return (
    <PageWrapper>
      <PageHeader title="Notices" />
      <NoticesList />
    </PageWrapper>
  );
}
