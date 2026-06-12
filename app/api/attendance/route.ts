import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, getSchoolIdFromSession } from "@/lib/api-auth";
import { attendanceBulkSchema } from "@/lib/validations";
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

  const parsed = attendanceBulkSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { date, records } = parsed.data;
  const attendanceDate = new Date(date);

  await Promise.all(
    records.map((record) =>
      prisma.attendance.upsert({
        where: {
          studentId_date: {
            studentId: record.studentId,
            date: attendanceDate,
          },
        },
        create: {
          studentId: record.studentId,
          date: attendanceDate,
          status: record.status,
          markedBy: session!.user.id,
          schoolId,
        },
        update: {
          status: record.status,
          markedBy: session!.user.id,
        },
      })
    )
  );

  await createAuditLog({
    userId: session!.user.id,
    action: "MARK_ATTENDANCE",
    table: "Attendance",
    newValue: { date, count: records.length },
    schoolId,
  });

  return NextResponse.json({ success: true, count: records.length });
}
