import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { AttendanceReportView } from "./attendance-report-view";

export default function AttendanceReportPage() {
  return (
    <PageWrapper>
      <PageHeader title="Attendance Reports" description="School-wide attendance analytics" />
      <AttendanceReportView />
    </PageWrapper>
  );
}
