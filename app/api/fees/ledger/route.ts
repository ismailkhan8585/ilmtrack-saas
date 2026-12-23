import { NextRequest, NextResponse } from "next/server";
import { FeeStatus, UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { badRequest, notFound, requireScope } from "@/lib/api-auth";
import { ADMIN_ROLES, canAccessStudent, scopeWhere } from "@/lib/scope";

export async function GET(req: NextRequest) {
  const ctx = await requireScope([...ADMIN_ROLES, UserRole.PARENT]);
  if ("error" in ctx) return ctx.error;
  const { scope } = ctx;

  const params = req.nextUrl.searchParams;
  const studentId = params.get("studentId");
  const cursor = params.get("cursor");
  const status = params.get("status");
  const limit = 30;

  // Parents only ever see their own child's ledger.
  if (scope.role === UserRole.PARENT) {
    if (!studentId) return badRequest("studentId required");
    if (!(await canAccessStudent(scope, studentId))) return notFound();
  }

  const fees = await prisma.fee.findMany({
    where: {
      ...(scope.role === UserRole.PARENT ? { schoolId: scope.schoolId } : scopeWhere(scope)),
      ...(studentId ? { studentId } : {}),
      ...(status && status in FeeStatus ? { status: status as FeeStatus } : {}),
    },
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    include: {
      payment: { select: { id: true, receiptNumber: true, method: true } },
      student: {
        select: {
          name: true,
          studentId: true,
          class: { select: { name: true } },
          branch: { select: { name: true } },
        },
      },
    },
  });

  const hasMore = fees.length > limit;
  const items = hasMore ? fees.slice(0, limit) : fees;

  return NextResponse.json({
    ledger: items,
    nextCursor: hasMore ? items[items.length - 1]?.id : null,
  });
}
