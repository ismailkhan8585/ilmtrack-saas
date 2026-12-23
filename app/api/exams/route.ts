import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { badRequest, notFound, requireScope } from "@/lib/api-auth";
import { ADMIN_ROLES, scopeWhere } from "@/lib/scope";

const examSchema = z
  .object({
    name: z.string().trim().min(1, "Exam name is required"),
    classId: z.string().min(1, "Class is required"),
    startDate: z.string().min(1),
    endDate: z.string().min(1),
  })
  .refine((d) => new Date(d.endDate) >= new Date(d.startDate), {
    message: "End date must be on or after the start date",
    path: ["endDate"],
  });

export async function GET(req: NextRequest) {
  const ctx = await requireScope([...ADMIN_ROLES, UserRole.TEACHER]);
  if ("error" in ctx) return ctx.error;

  const classId = req.nextUrl.searchParams.get("classId");

  const exams = await prisma.exam.findMany({
    where: { ...scopeWhere(ctx.scope), ...(classId ? { classId } : {}) },
    include: { class: { select: { name: true } }, branch: { select: { name: true } } },
    orderBy: { startDate: "desc" },
  });

  return NextResponse.json({ exams });
}

export async function POST(req: NextRequest) {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;

  const parsed = examSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest(parsed.error.flatten());

  const cls = await prisma.class.findFirst({
    where: { id: parsed.data.classId, ...scopeWhere(ctx.scope) },
    select: { id: true, branchId: true },
  });
  if (!cls) return notFound("Class not found in this branch");

  // New exams belong to the running academic session.
  const session = await prisma.academicSession.findFirst({
    where: { schoolId: ctx.scope.schoolId, isCurrent: true },
    select: { id: true },
  });

  const exam = await prisma.exam.create({
    data: {
      sessionId: session?.id,
      name: parsed.data.name,
      classId: cls.id,
      startDate: new Date(parsed.data.startDate),
      endDate: new Date(parsed.data.endDate),
      schoolId: ctx.scope.schoolId,
      branchId: cls.branchId,
    },
    include: { class: { select: { name: true } }, branch: { select: { name: true } } },
  });

  return NextResponse.json({ exam }, { status: 201 });
}
