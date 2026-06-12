import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, getSchoolIdFromSession } from "@/lib/api-auth";
import { z } from "zod";

const slotSchema = z.object({
  classId: z.string(),
  day: z.number().min(0).max(6),
  period: z.number().min(1).max(12),
  startTime: z.string(),
  endTime: z.string(),
  subjectId: z.string(),
  teacherId: z.string().optional(),
});

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export async function GET(req: NextRequest) {
  const { session, error } = await requireAuth([
    UserRole.SCHOOL_ADMIN,
    UserRole.TEACHER,
    UserRole.STUDENT,
  ]);
  if (error) return error;

  const schoolId = getSchoolIdFromSession(session!);
  if (!schoolId) return NextResponse.json({ error: "No school" }, { status: 400 });

  const classId = req.nextUrl.searchParams.get("classId");
  const teacherId = req.nextUrl.searchParams.get("teacherId");

  const slots = await prisma.timetable.findMany({
    where: {
      schoolId,
      ...(classId ? { classId } : {}),
      ...(teacherId ? { teacherId } : {}),
    },
    include: {
      subject: { select: { name: true } },
      teacher: { include: { user: { select: { name: true } } } },
      class: { select: { name: true } },
    },
    orderBy: [{ day: "asc" }, { period: "asc" }],
  });

  return NextResponse.json({ slots, days: DAYS });
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireAuth([UserRole.SCHOOL_ADMIN]);
  if (error) return error;

  const schoolId = getSchoolIdFromSession(session!);
  if (!schoolId) return NextResponse.json({ error: "No school" }, { status: 400 });

  const parsed = slotSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const slot = await prisma.timetable.create({
    data: { ...parsed.data, schoolId },
    include: { subject: true, class: true, teacher: { include: { user: true } } },
  });

  return NextResponse.json({ slot }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const { session, error } = await requireAuth([UserRole.SCHOOL_ADMIN]);
  if (error) return error;

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const schoolId = getSchoolIdFromSession(session!);
  await prisma.timetable.deleteMany({ where: { id, schoolId: schoolId! } });

  return NextResponse.json({ success: true });
}
