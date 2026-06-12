import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, getSchoolIdFromSession } from "@/lib/api-auth";

export async function GET(req: NextRequest) {
  const { session, error } = await requireAuth([
    UserRole.SCHOOL_ADMIN,
    UserRole.PARENT,
  ]);
  if (error) return error;

  const schoolId = getSchoolIdFromSession(session!);
  if (!schoolId) {
    return NextResponse.json({ error: "No school assigned" }, { status: 400 });
  }

  const studentId = req.nextUrl.searchParams.get("studentId");
  const status = req.nextUrl.searchParams.get("status");

  if (!studentId) {
    return NextResponse.json({ error: "studentId required" }, { status: 400 });
  }

  const fees = await prisma.fee.findMany({
    where: {
      studentId,
      schoolId,
      ...(status ? { status: status as "PAID" | "UNPAID" | "PENDING" | "PARTIAL" } : {}),
    },
    orderBy: [{ year: "desc" }, { month: "desc" }],
  });

  return NextResponse.json({ fees });
}
