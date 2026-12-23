import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { StudentForm } from "@/components/students/student-form";
import { prisma } from "@/lib/prisma";
import { scopeWhere } from "@/lib/scope";
import { listBranches, requireAdminScope } from "@/lib/server-data";
import { suggestAdmissionNumber } from "@/lib/students";
import { toDateInputValue } from "@/lib/utils";

export default async function NewStudentPage({ searchParams }: { searchParams: Promise<{ enquiry?: string }> }) {
  const { scope } = await requireAdminScope();
  const { enquiry: enquiryId } = await searchParams;
  const everyCampus = scopeWhere(scope.isOwner ? { ...scope, branchId: null } : scope);

  const [classes, branches, admissionNo, routes, enquiry] = await Promise.all([
    prisma.class.findMany({
      where: everyCampus,
      select: { id: true, name: true, branchId: true, sections: { select: { id: true, name: true }, orderBy: { name: "asc" } } },
      orderBy: { name: "asc" },
    }),
    scope.isOwner ? listBranches(scope.schoolId) : Promise.resolve(undefined),
    suggestAdmissionNumber(scope.schoolId),
    prisma.transportRoute.findMany({ where: everyCampus, select: { id: true, name: true, branchId: true, monthlyFare: true }, orderBy: { name: "asc" } }),
    enquiryId ? prisma.admissionEnquiry.findFirst({ where: { id: enquiryId, ...scopeWhere(scope) } }) : Promise.resolve(null),
  ]);

  return (
    <PageWrapper>
      <PageHeader
        eyebrow={enquiry ? "Admission from enquiry" : "Admissions"}
        title={enquiry ? `Admit ${enquiry.studentName}` : "New admission"}
        description="Enrol a student. Only the admission number and name are required — everything else can be completed later."
      />
      <div className="max-w-4xl">
        <StudentForm
          classes={classes}
          branches={branches}
          routes={routes}
          defaultValues={{
            studentId: admissionNo,
            branchId: enquiry?.branchId ?? scope.branchId ?? undefined,
            admissionDate: toDateInputValue(),
            ...(enquiry
              ? {
                  enquiryId: enquiry.id,
                  name: enquiry.studentName,
                  fatherName: enquiry.fatherName ?? undefined,
                  phone: enquiry.phone,
                  previousSchool: enquiry.previousSchool ?? undefined,
                  dob: enquiry.dob ? toDateInputValue(enquiry.dob) : undefined,
                }
              : {}),
          }}
        />
      </div>
    </PageWrapper>
  );
}
