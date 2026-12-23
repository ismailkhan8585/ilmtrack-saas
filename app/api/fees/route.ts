import { NextRequest, NextResponse } from "next/server";
import { FeeStatus, UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { badRequest, notFound, requireScope } from "@/lib/api-auth";
import { ADMIN_ROLES, canAccessStudent } from "@/lib/scope";

export async function GET(req: NextRequest) {
  const ctx = await requireScope([...ADMIN_ROLES, UserRole.PARENT, UserRole.STUDENT]);
  if ("error" in ctx) return ctx.error;

  const studentId = req.nextUrl.searchParams.get("studentId");
  const status = req.nextUrl.searchParams.get("status");
  if (!studentId) return badRequest("studentId required");

  if (!(await canAccessStudent(ctx.scope, studentId))) return notFound();

  const fees = await prisma.fee.findMany({
    where: {
      studentId,
      schoolId: ctx.scope.schoolId,
      ...(status && status in FeeStatus ? { status: status as FeeStatus } : {}),
    },
    orderBy: [{ year: "desc" }, { month: "desc" }],
  });

  return NextResponse.json({ fees });
}
