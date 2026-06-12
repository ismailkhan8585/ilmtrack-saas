import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { StudentForm } from "@/components/students/student-form";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function NewStudentPage() {
  const session = await auth();
  const classes = session?.user.schoolId
    ? await prisma.class.findMany({
        where: { schoolId: session.user.schoolId },
        include: { sections: true },
        orderBy: { name: "asc" },
      })
    : [];

  return (
    <PageWrapper>
      <PageHeader title="Add Student" description="Enroll a new student" />
      <StudentForm classes={classes} />
    </PageWrapper>
  );
}
