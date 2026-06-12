import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, checkRateLimit, getSchoolIdFromSession } from "@/lib/api-auth";
import { studentSchema } from "@/lib/validations";
import { maskCnic } from "@/lib/utils";
import { createAuditLog } from "@/lib/audit";
import { sanitizeObject } from "@/lib/sanitize";

export async function GET(req: NextRequest) {
  const { session, error } = await requireAuth([
    UserRole.SCHOOL_ADMIN,
    UserRole.TEACHER,
    UserRole.SUPER_ADMIN,
  ]);
  if (error) return error;

  const rateLimited = checkRateLimit(`students-${session!.user.id}`);
  if (rateLimited) return rateLimited;

  const schoolId = getSchoolIdFromSession(session!);
  if (!schoolId && session!.user.role !== UserRole.SUPER_ADMIN) {
    return NextResponse.json({ error: "No school assigned" }, { status: 400 });
  }

  const cursor = req.nextUrl.searchParams.get("cursor");
  const limit = Math.min(parseInt(req.nextUrl.searchParams.get("limit") ?? "20", 10), 50);

  const students = await prisma.student.findMany({
    where: { schoolId: schoolId! },
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      studentId: true,
      name: true,
      fatherName: true,
      photo: true,
      status: true,
      cnic: true,
      class: { select: { name: true } },
      section: { select: { name: true } },
    },
  });

  const hasMore = students.length > limit;
  const items = hasMore ? students.slice(0, limit) : students;
  const nextCursor = hasMore ? items[items.length - 1]?.id : null;

  return NextResponse.json({
    students: items.map((s) => ({ ...s, cnic: maskCnic(s.cnic) })),
    nextCursor,
  });
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireAuth([UserRole.SCHOOL_ADMIN]);
  if (error) return error;

  const schoolId = getSchoolIdFromSession(session!);
  if (!schoolId) {
    return NextResponse.json({ error: "No school assigned" }, { status: 400 });
  }

  const body = sanitizeObject(await req.json());
  const parsed = studentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const student = await prisma.student.create({
    data: {
      ...parsed.data,
      schoolId,
      dob: parsed.data.dob ? new Date(parsed.data.dob) : undefined,
    },
  });

  await createAuditLog({
    userId: session!.user.id,
    action: "CREATE",
    table: "Student",
    recordId: student.id,
    newValue: { studentId: student.studentId, name: student.name },
    schoolId,
  });

  return NextResponse.json({ student: { ...student, cnic: maskCnic(student.cnic) } }, { status: 201 });
}
