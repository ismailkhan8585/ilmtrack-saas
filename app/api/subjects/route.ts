import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { badRequest, notFound, requireBranch, requireScope } from "@/lib/api-auth";
import { ADMIN_ROLES, scopeWhere } from "@/lib/scope";

const subjectSchema = z.object({
  name: z.string().trim().min(1, "Subject name is required"),
  classId: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const ctx = await requireScope([...ADMIN_ROLES, UserRole.TEACHER]);
  if ("error" in ctx) return ctx.error;

  const classId = req.nextUrl.searchParams.get("classId");

  const subjects = await prisma.subject.findMany({
    where: {
      ...scopeWhere(ctx.scope),
      // A class's subjects include the branch-wide "general" ones.
      ...(classId ? { OR: [{ classId }, { classId: null }] } : {}),
    },
    include: { class: { select: { name: true } }, branch: { select: { name: true } } },
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ subjects });
}

export async function POST(req: NextRequest) {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;

  const parsed = subjectSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest(parsed.error.flatten());

  let branchId: string;
  if (parsed.data.classId) {
    const cls = await prisma.class.findFirst({
      where: { id: parsed.data.classId, ...scopeWhere(ctx.scope) },
      select: { branchId: true },
    });
    if (!cls) return notFound("Class not found in this branch");
    branchId = cls.branchId;
  } else {
    const branch = requireBranch(ctx.scope);
    if ("error" in branch) return branch.error;
    branchId = branch.branchId;
  }

  const subject = await prisma.subject.create({
    data: {
      name: parsed.data.name,
      classId: parsed.data.classId || undefined,
      schoolId: ctx.scope.schoolId,
      branchId,
    },
    include: { class: { select: { name: true } }, branch: { select: { name: true } } },
  });

  return NextResponse.json({ subject }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return badRequest("id required");

  const { count } = await prisma.subject.deleteMany({ where: { id, ...scopeWhere(ctx.scope) } });
  if (count === 0) return notFound();

  return NextResponse.json({ success: true });
}
