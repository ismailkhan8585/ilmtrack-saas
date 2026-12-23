import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { badRequest, notFound, requireScope } from "@/lib/api-auth";
import { ADMIN_ROLES, scopeWhere } from "@/lib/scope";

const structureSchema = z.object({
  classId: z.string().min(1, "Class is required"),
  type: z.string().trim().min(1, "Fee type is required"),
  amount: z.number().int("Use whole rupees").positive("Amount must be greater than zero"),
});

export async function GET(req: NextRequest) {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;

  const classId = req.nextUrl.searchParams.get("classId");

  const structures = await prisma.feeStructure.findMany({
    where: { ...scopeWhere(ctx.scope), ...(classId ? { classId } : {}) },
    include: { class: { select: { name: true } }, branch: { select: { name: true } } },
    orderBy: [{ class: { name: "asc" } }, { type: "asc" }],
  });

  return NextResponse.json({ structures });
}

export async function POST(req: NextRequest) {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;

  const parsed = structureSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest(parsed.error.flatten());

  const cls = await prisma.class.findFirst({
    where: { id: parsed.data.classId, ...scopeWhere(ctx.scope) },
    select: { id: true, branchId: true },
  });
  if (!cls) return notFound("Class not found in this branch");

  try {
    const structure = await prisma.feeStructure.create({
      data: { ...parsed.data, schoolId: ctx.scope.schoolId, branchId: cls.branchId },
      include: { class: { select: { name: true } }, branch: { select: { name: true } } },
    });
    return NextResponse.json({ structure }, { status: 201 });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return NextResponse.json(
        { error: `This class already has a ${parsed.data.type} fee. Delete it first to change the amount.` },
        { status: 409 }
      );
    }
    throw e;
  }
}

export async function DELETE(req: NextRequest) {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return badRequest("id required");

  const { count } = await prisma.feeStructure.deleteMany({
    where: { id, ...scopeWhere(ctx.scope) },
  });
  if (count === 0) return notFound();

  return NextResponse.json({ success: true });
}
