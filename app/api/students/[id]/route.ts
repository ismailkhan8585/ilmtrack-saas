import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, getSchoolIdFromSession } from "@/lib/api-auth";
import { studentSchema } from "@/lib/validations";
import { maskCnic } from "@/lib/utils";
import { createAuditLog } from "@/lib/audit";
import { sanitizeObject } from "@/lib/sanitize";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const { session, error } = await requireAuth([
    UserRole.SCHOOL_ADMIN,
    UserRole.TEACHER,
    UserRole.PARENT,
  ]);
  if (error) return error;

  const schoolId = getSchoolIdFromSession(session!);
  const { id } = await params;

  const student = await prisma.student.findFirst({
    where: {
      id,
      ...(schoolId ? { schoolId } : {}),
      ...(session!.user.role === UserRole.PARENT
        ? { parentId: session!.user.id }
        : {}),
      ...(session!.user.role === UserRole.STUDENT
        ? { userId: session!.user.id }
        : {}),
    },
    include: {
      class: true,
      section: true,
      results: { include: { exam: true, subject: true } },
    },
  });

  if (!student) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({
    student: { ...student, cnic: maskCnic(student.cnic) },
  });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const { session, error } = await requireAuth([UserRole.SCHOOL_ADMIN]);
  if (error) return error;

  const schoolId = getSchoolIdFromSession(session!);
  if (!schoolId) {
    return NextResponse.json({ error: "No school assigned" }, { status: 400 });
  }

  const { id } = await params;
  const body = sanitizeObject(await req.json());
  const parsed = studentSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const existing = await prisma.student.findFirst({ where: { id, schoolId } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const student = await prisma.student.update({
    where: { id },
    data: {
      ...parsed.data,
      dob: parsed.data.dob ? new Date(parsed.data.dob) : undefined,
    },
  });

  await createAuditLog({
    userId: session!.user.id,
    action: "UPDATE",
    table: "Student",
    recordId: id,
    oldValue: { name: existing.name },
    newValue: { name: student.name },
    schoolId,
  });

  return NextResponse.json({ student: { ...student, cnic: maskCnic(student.cnic) } });
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { session, error } = await requireAuth([UserRole.SCHOOL_ADMIN]);
  if (error) return error;

  const schoolId = getSchoolIdFromSession(session!);
  if (!schoolId) {
    return NextResponse.json({ error: "No school assigned" }, { status: 400 });
  }

  const { id } = await params;
  const existing = await prisma.student.findFirst({ where: { id, schoolId } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.student.delete({ where: { id } });

  await createAuditLog({
    userId: session!.user.id,
    action: "DELETE",
    table: "Student",
    recordId: id,
    oldValue: { name: existing.name, studentId: existing.studentId },
    schoolId,
  });

  return NextResponse.json({ success: true });
}
