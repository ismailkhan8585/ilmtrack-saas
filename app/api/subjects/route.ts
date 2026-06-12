import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, getSchoolIdFromSession } from "@/lib/api-auth";
import { z } from "zod";

const subjectSchema = z.object({
  name: z.string().min(1),
  classId: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const { session, error } = await requireAuth([
    UserRole.SCHOOL_ADMIN,
    UserRole.TEACHER,
  ]);
  if (error) return error;

  const schoolId = getSchoolIdFromSession(session!);
  if (!schoolId) return NextResponse.json({ error: "No school" }, { status: 400 });

  const classId = req.nextUrl.searchParams.get("classId");

  const subjects = await prisma.subject.findMany({
    where: { schoolId, ...(classId ? { classId } : {}) },
    include: { class: { select: { name: true } } },
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ subjects });
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireAuth([UserRole.SCHOOL_ADMIN]);
  if (error) return error;

  const schoolId = getSchoolIdFromSession(session!);
  if (!schoolId) return NextResponse.json({ error: "No school" }, { status: 400 });

  const parsed = subjectSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const subject = await prisma.subject.create({
    data: { ...parsed.data, schoolId },
    include: { class: true },
  });

  return NextResponse.json({ subject }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const { session, error } = await requireAuth([UserRole.SCHOOL_ADMIN]);
  if (error) return error;

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const schoolId = getSchoolIdFromSession(session!);
  await prisma.subject.deleteMany({ where: { id, schoolId: schoolId! } });

  return NextResponse.json({ success: true });
}
