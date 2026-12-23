import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { badRequest, notFound, requireScope } from "@/lib/api-auth";
import { resultEntrySchema } from "@/lib/validations";
import { calculateGrade } from "@/lib/utils";
import { createAuditLog } from "@/lib/audit";
import { ADMIN_ROLES, scopeWhere } from "@/lib/scope";

const STAFF = [...ADMIN_ROLES, UserRole.TEACHER];

/** Saved marks for an exam + subject, so the entry sheet opens pre-filled. */
export async function GET(req: NextRequest) {
  const ctx = await requireScope(STAFF);
  if ("error" in ctx) return ctx.error;

  const examId = req.nextUrl.searchParams.get("examId");
  const subjectId = req.nextUrl.searchParams.get("subjectId");
  if (!examId || !subjectId) return badRequest("examId and subjectId required");

  const results = await prisma.result.findMany({
    where: { examId, subjectId, ...scopeWhere(ctx.scope) },
    select: { studentId: true, marksObtained: true, totalMarks: true, grade: true },
  });

  return NextResponse.json({ results });
}

export async function POST(req: NextRequest) {
  const ctx = await requireScope(STAFF);
  if ("error" in ctx) return ctx.error;
  const { scope, session } = ctx;

  const parsed = resultEntrySchema.safeParse(await req.json());
  if (!parsed.success) return badRequest(parsed.error.flatten());

  const { examId, subjectId, entries } = parsed.data;

  const exam = await prisma.exam.findFirst({
    where: { id: examId, ...scopeWhere(scope) },
    select: { id: true, branchId: true, classId: true },
  });
  if (!exam) return notFound("Exam not found");

  const [subject, students] = await Promise.all([
    prisma.subject.findFirst({ where: { id: subjectId, branchId: exam.branchId }, select: { id: true } }),
    prisma.student.findMany({
      where: { id: { in: entries.map((e) => e.studentId) }, branchId: exam.branchId },
      select: { id: true },
    }),
  ]);
  if (!subject) return badRequest("Subject does not belong to this branch.");
  if (students.length !== new Set(entries.map((e) => e.studentId)).size) {
    return badRequest("Some students are not in this branch.");
  }
  if (entries.some((e) => e.marksObtained > e.totalMarks)) {
    return badRequest("Obtained marks cannot exceed total marks.");
  }

  await prisma.$transaction(
    entries.map((entry) => {
      const grade = calculateGrade((entry.marksObtained / entry.totalMarks) * 100);
      return prisma.result.upsert({
        where: {
          studentId_examId_subjectId: { studentId: entry.studentId, examId, subjectId },
        },
        create: {
          studentId: entry.studentId,
          examId,
          subjectId,
          marksObtained: entry.marksObtained,
          totalMarks: entry.totalMarks,
          grade,
          schoolId: scope.schoolId,
          branchId: exam.branchId,
        },
        update: {
          marksObtained: entry.marksObtained,
          totalMarks: entry.totalMarks,
          grade,
        },
      });
    })
  );

  await createAuditLog({
    userId: session.user.id,
    action: "SAVE_RESULTS",
    table: "Result",
    newValue: { examId, subjectId, count: entries.length },
    schoolId: scope.schoolId,
    branchId: exam.branchId,
  });

  return NextResponse.json({ success: true, count: entries.length });
}
