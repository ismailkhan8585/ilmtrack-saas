import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, getSchoolIdFromSession } from "@/lib/api-auth";
import { renderPdfToBuffer } from "@/lib/pdf";
import { ReportCardPdf } from "@/components/results/report-card-pdf";
import { calculateGrade } from "@/lib/utils";
import React from "react";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const { session, error } = await requireAuth([
    UserRole.SCHOOL_ADMIN,
    UserRole.TEACHER,
    UserRole.PARENT,
    UserRole.STUDENT,
  ]);
  if (error) return error;

  const schoolId = getSchoolIdFromSession(session!);
  if (!schoolId) {
    return NextResponse.json({ error: "No school assigned" }, { status: 400 });
  }

  const studentId = req.nextUrl.searchParams.get("studentId");
  const examId = req.nextUrl.searchParams.get("examId");

  if (!studentId || !examId) {
    return NextResponse.json({ error: "studentId and examId required" }, { status: 400 });
  }

  const [school, student, exam, results] = await Promise.all([
    prisma.school.findUnique({ where: { id: schoolId } }),
    prisma.student.findFirst({
      where: { id: studentId, schoolId },
      include: { class: true, section: true },
    }),
    prisma.exam.findFirst({ where: { id: examId, schoolId } }),
    prisma.result.findMany({
      where: { studentId, examId, schoolId },
      include: { subject: true },
    }),
  ]);

  if (!school || !student || !exam) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const subjects = results.map((r) => ({
    name: r.subject.name,
    marksObtained: r.marksObtained,
    totalMarks: r.totalMarks,
    grade: r.grade ?? calculateGrade((r.marksObtained / r.totalMarks) * 100),
  }));

  const totalObtained = subjects.reduce((s, x) => s + x.marksObtained, 0);
  const totalMarks = subjects.reduce((s, x) => s + x.totalMarks, 0);
  const percentage = totalMarks > 0 ? (totalObtained / totalMarks) * 100 : 0;

  const allStudentTotals = await prisma.result.groupBy({
    by: ["studentId"],
    where: { examId, schoolId },
    _sum: { marksObtained: true },
  });

  const sorted = allStudentTotals
    .map((r) => ({ studentId: r.studentId, total: r._sum.marksObtained ?? 0 }))
    .sort((a, b) => b.total - a.total);
  const position = sorted.findIndex((s) => s.studentId === studentId) + 1;

  const pdfData = {
    school: { name: school.name, logo: school.logo, address: school.address },
    student: {
      name: student.name,
      studentId: student.studentId,
      fatherName: student.fatherName,
      photo: student.photo,
      className: student.class?.name,
      sectionName: student.section?.name,
    },
    exam: { name: exam.name },
    subjects,
    totalObtained,
    totalMarks,
    percentage,
    grade: calculateGrade(percentage),
    position: position > 0 ? position : undefined,
  };

  const buffer = await renderPdfToBuffer(
    React.createElement(ReportCardPdf, { data: pdfData }) as never
  );

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="report-${student.studentId}.pdf"`,
    },
  });
}
