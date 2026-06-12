import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, getSchoolIdFromSession } from "@/lib/api-auth";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const { session, error } = await requireAuth([
    UserRole.SCHOOL_ADMIN,
    UserRole.TEACHER,
    UserRole.PARENT,
  ]);
  if (error) return error;

  const { id } = await params;
  const schoolId = getSchoolIdFromSession(session!);

  const student = await prisma.student.findFirst({
    where: {
      id,
      ...(schoolId ? { schoolId } : {}),
      ...(session!.user.role === UserRole.PARENT
        ? { parentId: session!.user.id }
        : {}),
    },
  });

  if (!student) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const from = new Date();
  from.setDate(from.getDate() - 60);

  const attendances = await prisma.attendance.findMany({
    where: { studentId: id, date: { gte: from } },
    orderBy: { date: "desc" },
    take: 60,
  });

  return NextResponse.json({
    attendances: attendances.map((a) => ({
      date: a.date.toISOString(),
      status: a.status,
    })),
  });
}
