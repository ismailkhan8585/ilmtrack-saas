import { notFound } from "next/navigation";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { StudentForm } from "@/components/students/student-form";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function EditStudentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user.schoolId) notFound();

  const [student, classes] = await Promise.all([
    prisma.student.findFirst({ where: { id, schoolId: session.user.schoolId } }),
    prisma.class.findMany({
      where: { schoolId: session.user.schoolId },
      include: { sections: true },
    }),
  ]);

  if (!student) notFound();

  return (
    <PageWrapper>
      <PageHeader title="Edit Student" description={student.name} />
      <StudentForm
        studentId={id}
        classes={classes}
        defaultValues={{
          studentId: student.studentId,
          name: student.name,
          fatherName: student.fatherName ?? undefined,
          motherName: student.motherName ?? undefined,
          dob: student.dob ? student.dob.toISOString().split("T")[0] : undefined,
          gender: (student.gender as "Male" | "Female" | "Other") ?? undefined,
          phone: student.phone ?? undefined,
          address: student.address ?? undefined,
          classId: student.classId ?? undefined,
          sectionId: student.sectionId ?? undefined,
          status: student.status,
        }}
      />
    </PageWrapper>
  );
}
