import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, getSchoolIdFromSession } from "@/lib/api-auth";
import { resultEntrySchema } from "@/lib/validations";
import { calculateGrade } from "@/lib/utils";
import { createAuditLog } from "@/lib/audit";

export async function POST(req: NextRequest) {
  const { session, error } = await requireAuth([
    UserRole.SCHOOL_ADMIN,
    UserRole.TEACHER,
  ]);
  if (error) return error;

  const schoolId = getSchoolIdFromSession(session!);
  if (!schoolId) {
    return NextResponse.json({ error: "No school assigned" }, { status: 400 });
  }

  const parsed = resultEntrySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { examId, subjectId, entries } = parsed.data;

  await Promise.all(
    entries.map((entry) => {
      const pct = (entry.marksObtained / entry.totalMarks) * 100;
      return prisma.result.upsert({
        where: {
          studentId_examId_subjectId: {
            studentId: entry.studentId,
            examId,
            subjectId,
          },
        },
        create: {
          studentId: entry.studentId,
          examId,
          subjectId,
          marksObtained: entry.marksObtained,
          totalMarks: entry.totalMarks,
          grade: calculateGrade(pct),
          schoolId,
        },
        update: {
          marksObtained: entry.marksObtained,
          totalMarks: entry.totalMarks,
          grade: calculateGrade(pct),
        },
      });
    })
  );

  await createAuditLog({
    userId: session!.user.id,
    action: "SAVE_RESULTS",
    table: "Result",
    newValue: { examId, subjectId, count: entries.length },
    schoolId,
  });

  return NextResponse.json({ success: true, count: entries.length });
}
