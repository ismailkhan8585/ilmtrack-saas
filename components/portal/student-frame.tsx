import { PageWrapper } from "@/components/layout/page-wrapper";
import { NoProfile } from "@/components/shared/no-profile";
import { StudentHero } from "@/components/portal/student-hero";
import { getOwnStudent, type PortalStudent } from "@/lib/student-portal";
import { requirePageScope } from "@/lib/server-data";

export async function StudentFrame({
  greeting,
  hero = true,
  render,
}: {
  greeting?: string;
  hero?: boolean;
  render: (student: PortalStudent) => Promise<React.ReactNode> | React.ReactNode;
}) {
  const { session } = await requirePageScope();
  const student = await getOwnStudent(session.user.id);
  if (!student) {
    return (
      <PageWrapper>
        <NoProfile what="student" />
      </PageWrapper>
    );
  }
  return (
    <PageWrapper>
      {hero && <StudentHero student={student} greeting={greeting} />}
      {await render(student)}
    </PageWrapper>
  );
}
