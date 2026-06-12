import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, Pencil } from "lucide-react";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { maskCnic, formatDate } from "@/lib/utils";
import { StudentProfileTabs } from "./student-profile-tabs";

export const dynamic = "force-dynamic";

export default async function StudentProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user.schoolId) notFound();

  const student = await prisma.student.findFirst({
    where: { id, schoolId: session.user.schoolId },
    include: {
      class: true,
      section: true,
      fees: { orderBy: [{ year: "desc" }, { month: "desc" }], take: 12 },
      attendances: { orderBy: { date: "desc" }, take: 30 },
      results: {
        include: { exam: true, subject: true },
        orderBy: { createdAt: "desc" },
        take: 20,
      },
    },
  });

  if (!student) notFound();

  const exams = await prisma.exam.findMany({
    where: { schoolId: session.user.schoolId, classId: student.classId ?? undefined },
    take: 5,
  });

  return (
    <PageWrapper>
      <div className="relative mb-8">
        <div className="h-32 rounded-2xl bg-gradient-to-r from-brand-500 to-brand-700" />
        <div className="absolute -bottom-12 left-6 flex items-end gap-4">
          <Avatar className="h-24 w-24 border-4 border-white shadow-lg">
            <AvatarImage src={student.photo ?? undefined} />
            <AvatarFallback name={student.name} className="text-2xl" />
          </Avatar>
          <div className="pb-2">
            <h1 className="font-display text-2xl font-bold">{student.name}</h1>
            <p className="text-gray-500">
              {student.studentId} · {student.class?.name}
              {student.section ? ` (${student.section.name})` : ""}
            </p>
          </div>
          <div className="ml-auto flex gap-2 pb-2">
            <Badge variant={student.status === "ACTIVE" ? "present" : "default"}>
              {student.status}
            </Badge>
            <Button variant="secondary" size="sm" asChild>
              <Link href={`/school-admin/students/${id}/edit`}>
                <Pencil className="h-4 w-4" /> Edit
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-16 grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader><CardTitle className="text-sm">Contact</CardTitle></CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p>Father: {student.fatherName ?? "—"}</p>
            <p>Phone: {student.phone ?? "—"}</p>
            <p>CNIC: {maskCnic(student.cnic)}</p>
            {student.dob && <p>DOB: {formatDate(student.dob)}</p>}
          </CardContent>
        </Card>
      </div>

      <StudentProfileTabs
        studentId={id}
        fees={student.fees}
        attendances={student.attendances}
        results={student.results}
        exams={exams}
      />
    </PageWrapper>
  );
}
