import { NextRequest, NextResponse } from "next/server";
import { FeeStatus, UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, getSchoolIdFromSession } from "@/lib/api-auth";
import { z } from "zod";

const generateSchema = z.object({
  month: z.number().min(1).max(12),
  year: z.number().min(2020),
  classId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const { session, error } = await requireAuth([UserRole.SCHOOL_ADMIN]);
  if (error) return error;

  const schoolId = getSchoolIdFromSession(session!);
  if (!schoolId) return NextResponse.json({ error: "No school" }, { status: 400 });

  const parsed = generateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { month, year, classId } = parsed.data;

  const structures = await prisma.feeStructure.findMany({
    where: { schoolId, ...(classId ? { classId } : {}) },
  });

  const students = await prisma.student.findMany({
    where: { schoolId, status: "ACTIVE", ...(classId ? { classId } : {}) },
    select: { id: true, classId: true },
  });

  let created = 0;

  for (const student of students) {
    const toApply = classId
      ? structures
      : structures.filter((s) => s.classId === student.classId);

    for (const structure of toApply) {
      const exists = await prisma.fee.findFirst({
        where: {
          studentId: student.id,
          type: structure.type,
          month,
          year,
          schoolId,
        },
      });
      if (!exists) {
        await prisma.fee.create({
          data: {
            studentId: student.id,
            type: structure.type,
            amount: structure.amount,
            month,
            year,
            status: FeeStatus.UNPAID,
            schoolId,
          },
        });
        created++;
      }
    }
  }

  return NextResponse.json({ success: true, created });
}
