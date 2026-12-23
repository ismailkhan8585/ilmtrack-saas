import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { badRequest, requireScope } from "@/lib/api-auth";
import { attendanceBulkSchema } from "@/lib/validations";
import { createAuditLog } from "@/lib/audit";
import { ADMIN_ROLES, scopeWhere } from "@/lib/scope";

const STAFF = [...ADMIN_ROLES, UserRole.TEACHER];

/** Existing marks for a day, so the register opens pre-filled. */
export async function GET(req: NextRequest) {
  const ctx = await requireScope(STAFF);
  if ("error" in ctx) return ctx.error;

  const date = req.nextUrl.searchParams.get("date");
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return badRequest("date (YYYY-MM-DD) is required");
  }

  const records = await prisma.attendance.findMany({
    where: { ...scopeWhere(ctx.scope), date: new Date(date) },
    select: { studentId: true, status: true },
  });

  return NextResponse.json({ records });
}

export async function POST(req: NextRequest) {
  const ctx = await requireScope(STAFF);
  if ("error" in ctx) return ctx.error;
  const { scope, session } = ctx;

  const parsed = attendanceBulkSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest(parsed.error.flatten());

  const { date, records } = parsed.data;
  const attendanceDate = new Date(date);

  // Every student must be inside the caller's branch scope.
  const ids = [...new Set(records.map((r) => r.studentId))];
  const students = await prisma.student.findMany({
    where: { id: { in: ids }, ...scopeWhere(scope) },
    select: { id: true, branchId: true },
  });
  if (students.length !== ids.length) {
    return badRequest("Some students are not in your branch.");
  }
  const branchOf = new Map(students.map((s) => [s.id, s.branchId]));

  await prisma.$transaction(
    records.map((record) =>
      prisma.attendance.upsert({
        where: { studentId_date: { studentId: record.studentId, date: attendanceDate } },
        create: {
          studentId: record.studentId,
          date: attendanceDate,
          status: record.status,
          markedBy: session.user.id,
          schoolId: scope.schoolId,
          branchId: branchOf.get(record.studentId)!,
        },
        update: { status: record.status, markedBy: session.user.id },
      })
    )
  );

  await createAuditLog({
    userId: session.user.id,
    action: "MARK_ATTENDANCE",
    table: "Attendance",
    newValue: { date, count: records.length },
    schoolId: scope.schoolId,
    branchId: scope.branchId,
  });

  return NextResponse.json({ success: true, count: records.length });
}
