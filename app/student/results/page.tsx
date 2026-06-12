import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { StudentResults } from "./student-results";
import { auth } from "@/lib/auth";
import { getStudentByUserId } from "@/lib/portal";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function StudentResultsPage() {
  const session = await auth();
  const student = session ? await getStudentByUserId(session.user.id) : null;
  if (!student) redirect("/student/dashboard");

  return (
    <PageWrapper>
      <PageHeader title="My Results" />
      <StudentResults studentId={student.id} />
    </PageWrapper>
  );
}
