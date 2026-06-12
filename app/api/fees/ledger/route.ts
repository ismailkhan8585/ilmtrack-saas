import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, getSchoolIdFromSession } from "@/lib/api-auth";

export async function GET(req: NextRequest) {
  const { session, error } = await requireAuth([UserRole.SCHOOL_ADMIN, UserRole.PARENT]);
  if (error) return error;

  const schoolId = getSchoolIdFromSession(session!);
  if (!schoolId) return NextResponse.json({ error: "No school" }, { status: 400 });

  const studentId = req.nextUrl.searchParams.get("studentId");
  const cursor = req.nextUrl.searchParams.get("cursor");
  const limit = 30;

  const fees = await prisma.fee.findMany({
    where: {
      schoolId,
      ...(studentId ? { studentId } : {}),
    },
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    orderBy: [{ paidAt: "desc" }, { createdAt: "desc" }],
    include: {
      student: { select: { name: true, studentId: true, class: { select: { name: true } } } },
    },
  });

  const hasMore = fees.length > limit;
  const items = hasMore ? fees.slice(0, limit) : fees;

  return NextResponse.json({
    ledger: items,
    nextCursor: hasMore ? items[items.length - 1]?.id : null,
  });
}
