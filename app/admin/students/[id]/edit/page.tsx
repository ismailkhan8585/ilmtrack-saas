import { notFound } from "next/navigation";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { StudentForm } from "@/components/students/student-form";
import { prisma } from "@/lib/prisma";
import { scopeWhere } from "@/lib/scope";
import { listBranches, requireAdminScope } from "@/lib/server-data";

export default async function EditStudentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { scope } = await requireAdminScope();

  const student = await prisma.student.findFirst({ where: { id, ...scopeWhere(scope) } });
  if (!student) notFound();

  const [classes, branches, routes] = await Promise.all([
    prisma.class.findMany({
      // The owner may transfer, so offer every branch's classes.
      where: scope.isOwner ? { schoolId: scope.schoolId } : { branchId: student.branchId },
      select: { id: true, name: true, branchId: true, sections: { select: { id: true, name: true }, orderBy: { name: "asc" } } },
      orderBy: { name: "asc" },
    }),
    scope.isOwner ? listBranches(scope.schoolId) : Promise.resolve(undefined),
    prisma.transportRoute.findMany({
      where: scope.isOwner ? { schoolId: scope.schoolId } : { branchId: student.branchId },
      select: { id: true, name: true, branchId: true, monthlyFare: true },
      orderBy: { name: "asc" },
    }),
  ]);
  const text = (v: string | null) => v ?? "";

  return (
    <PageWrapper>
      <PageHeader eyebrow="Edit student" title={student.name} description={`Admission no. ${student.studentId}`} />
      <div className="max-w-4xl">
        <StudentForm
          studentId={id}
          classes={classes}
          branches={branches}
          routes={routes}
          defaultValues={{
            studentId: student.studentId,
            name: student.name,
            fatherName: student.fatherName ?? undefined,
            motherName: student.motherName ?? undefined,
            dob: student.dob ? student.dob.toISOString().split("T")[0] : undefined,
            admissionDate: student.admissionDate.toISOString().split("T")[0],
            gender: (student.gender as "Male" | "Female" | "Other") ?? undefined,
            cnic: undefined,
            phone: student.phone ?? undefined,
            address: student.address ?? undefined,
            classId: student.classId ?? undefined,
            sectionId: student.sectionId ?? undefined,
            branchId: student.branchId,
            status: student.status,
            bloodGroup: text(student.bloodGroup),
            religion: text(student.religion),
            fatherCnic: text(student.fatherCnic),
            fatherOccupation: text(student.fatherOccupation),
            emergencyPhone: text(student.emergencyPhone),
            previousSchool: text(student.previousSchool),
            medicalNotes: text(student.medicalNotes),
            transportRouteId: text(student.transportRouteId),
            pickupStop: text(student.pickupStop),
            leftAt: student.leftAt ? student.leftAt.toISOString().split("T")[0] : "",
            leavingReason: text(student.leavingReason),
          }}
        />
      </div>
    </PageWrapper>
  );
}
