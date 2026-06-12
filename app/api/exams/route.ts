import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, getSchoolIdFromSession } from "@/lib/api-auth";
import { z } from "zod";

const examSchema = z.object({
  name: z.string().min(1),
  classId: z.string(),
  startDate: z.string(),
  endDate: z.string(),
});

export async function GET(req: NextRequest) {
  const { session, error } = await requireAuth([
    UserRole.SCHOOL_ADMIN,
    UserRole.TEACHER,
  ]);
  if (error) return error;

  const schoolId = getSchoolIdFromSession(session!);
  if (!schoolId) {
    return NextResponse.json({ error: "No school assigned" }, { status: 400 });
  }

  const classId = req.nextUrl.searchParams.get("classId");

  const exams = await prisma.exam.findMany({
    where: { schoolId, ...(classId ? { classId } : {}) },
    include: { class: { select: { name: true } } },
    orderBy: { startDate: "desc" },
  });

  return NextResponse.json({ exams });
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireAuth([UserRole.SCHOOL_ADMIN]);
  if (error) return error;

  const schoolId = getSchoolIdFromSession(session!);
  if (!schoolId) {
    return NextResponse.json({ error: "No school assigned" }, { status: 400 });
  }

  const parsed = examSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const exam = await prisma.exam.create({
    data: {
      name: parsed.data.name,
      classId: parsed.data.classId,
      startDate: new Date(parsed.data.startDate),
      endDate: new Date(parsed.data.endDate),
      schoolId,
    },
    include: { class: true },
  });

  return NextResponse.json({ exam }, { status: 201 });
}
