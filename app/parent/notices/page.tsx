import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { NoticesList } from "@/components/notices/notices-list";

export const dynamic = "force-dynamic";

export default function ParentNoticesPage() {
  return (
    <PageWrapper>
      <PageHeader title="Notices" description="Announcements from school" />
      <NoticesList />
    </PageWrapper>
  );
}
