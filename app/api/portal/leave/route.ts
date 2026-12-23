import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { badRequest, requireScope } from "@/lib/api-auth";
import { studentAccessWhere } from "@/lib/scope";

const dateRe = /^\d{4}-\d{2}-\d{2}$/;
const leaveSchema = z
  .object({
    studentId: z.string().optional(),
    fromDate: z.string().regex(dateRe, "Pick a start date"),
    toDate: z.string().regex(dateRe, "Pick an end date"),
    reason: z.string().trim().min(5, "Please give a short reason").max(500),
  })
  .refine((v) => v.fromDate <= v.toDate, { message: "The leave ends before it starts", path: ["toDate"] });

const select = {
  id: true,
  fromDate: true,
  toDate: true,
  reason: true,
  status: true,
  reviewNote: true,
  createdAt: true,
  student: { select: { name: true } },
} as const;

/** The signed-in parent's or teacher's own leave applications. */
export async function GET() {
  const ctx = await requireScope([UserRole.PARENT, UserRole.TEACHER]);
  if ("error" in ctx) return ctx.error;
  const leaves = await prisma.leaveRequest.findMany({
    where: { requestedById: ctx.scope.userId },
    orderBy: { createdAt: "desc" },
    take: 30,
    select,
  });
  return NextResponse.json({ leaves });
}

export async function POST(req: NextRequest) {
  const ctx = await requireScope([UserRole.PARENT, UserRole.TEACHER]);
  if ("error" in ctx) return ctx.error;
  const { scope } = ctx;

  const parsed = leaveSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? "Please check the form");
  const { studentId, fromDate, toDate, reason } = parsed.data;

  let target: { studentId?: string; staffId?: string; branchId: string };
  if (scope.role === UserRole.PARENT) {
    if (!studentId) return badRequest("Choose your child");
    const child = await prisma.student.findFirst({ where: studentAccessWhere(scope, studentId), select: { id: true, branchId: true } });
    if (!child) return badRequest("Choose your child");
    target = { studentId: child.id, branchId: child.branchId };
  } else {
    const teacher = await prisma.teacher.findFirst({ where: { userId: scope.userId }, select: { staffId: true, branchId: true } });
    if (!teacher?.staffId) return badRequest("Your staff record isn't set up yet. Please ask the office.");
    target = { staffId: teacher.staffId, branchId: teacher.branchId };
  }

  const leave = await prisma.leaveRequest.create({
    data: {
      ...target,
      fromDate: new Date(fromDate),
      toDate: new Date(toDate),
      reason,
      requestedById: scope.userId,
      schoolId: scope.schoolId,
    },
    select,
  });
  return NextResponse.json({ leave }, { status: 201 });
}
