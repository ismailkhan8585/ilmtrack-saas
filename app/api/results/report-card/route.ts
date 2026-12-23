import { NextRequest, NextResponse } from "next/server";
import React from "react";
import { prisma } from "@/lib/prisma";
import { badRequest, notFound, requireScope } from "@/lib/api-auth";
import { renderPdfToBuffer } from "@/lib/pdf";
import { ReportCardPdf } from "@/components/results/report-card-pdf";
import { calculateGrade } from "@/lib/utils";
import { studentAccessWhere } from "@/lib/scope";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const ctx = await requireScope();
  if ("error" in ctx) return ctx.error;
  const { scope } = ctx;

  const studentId = req.nextUrl.searchParams.get("studentId");
  const examId = req.nextUrl.searchParams.get("examId");
  if (!studentId || !examId) return badRequest("studentId and examId required");

  const student = await prisma.student.findFirst({
    where: studentAccessWhere(scope, studentId),
    include: { class: true, section: true, branch: true, school: true },
  });
  if (!student) return notFound();

  const [exam, results, allStudentTotals] = await Promise.all([
    prisma.exam.findFirst({ where: { id: examId, branchId: student.branchId } }),
    prisma.result.findMany({
      where: { studentId, examId },
      include: { subject: true },
      orderBy: { subject: { name: "asc" } },
    }),
    prisma.result.groupBy({
      by: ["studentId"],
      where: { examId },
      _sum: { marksObtained: true },
    }),
  ]);
  if (!exam) return notFound("Exam not found");

  const subjects = results.map((r) => ({
    name: r.subject.name,
    marksObtained: r.marksObtained,
    totalMarks: r.totalMarks,
    grade: r.grade ?? calculateGrade((r.marksObtained / r.totalMarks) * 100),
  }));

  const totalObtained = subjects.reduce((s, x) => s + x.marksObtained, 0);
  const totalMarks = subjects.reduce((s, x) => s + x.totalMarks, 0);
  const percentage = totalMarks > 0 ? (totalObtained / totalMarks) * 100 : 0;

  const ranked = allStudentTotals
    .map((r) => ({ studentId: r.studentId, total: r._sum.marksObtained ?? 0 }))
    .sort((a, b) => b.total - a.total);
  const position = ranked.findIndex((s) => s.studentId === studentId) + 1;

  const buffer = await renderPdfToBuffer(
    React.createElement(ReportCardPdf, {
      data: {
        school: {
          name: student.school.name,
          logo: student.school.logo,
          address: student.branch.address ?? student.school.address,
        },
        branchName: student.branch.name,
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
      },
    }) as never
  );

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="report-${student.studentId}.pdf"`,
    },
  });
}
