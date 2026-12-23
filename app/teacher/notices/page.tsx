import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { NoticesList } from "@/components/notices/notices-list";

export default function TeacherNoticesPage() {
  return (
    <PageWrapper>
      <PageHeader title="Notices" description="Announcements from the school and your campus." />
      <NoticesList />
    </PageWrapper>
  );
}
