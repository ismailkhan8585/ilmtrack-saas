import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { badRequest, notFound, requireScope } from "@/lib/api-auth";
import { ADMIN_ROLES, scopeWhere } from "@/lib/scope";

const sectionSchema = z.object({
  name: z.string().trim().min(1, "Section name is required"),
  classId: z.string(),
  teacherId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;

  const parsed = sectionSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest(parsed.error.flatten());

  const cls = await prisma.class.findFirst({
    where: { id: parsed.data.classId, ...scopeWhere(ctx.scope) },
    select: { id: true, branchId: true },
  });
  if (!cls) return notFound("Class not found");

  if (parsed.data.teacherId) {
    const teacher = await prisma.teacher.findFirst({
      where: { id: parsed.data.teacherId, branchId: cls.branchId },
      select: { id: true },
    });
    if (!teacher) return badRequest("Teacher must belong to the same branch.");
  }

  try {
    const section = await prisma.section.create({
      data: parsed.data,
      include: { _count: { select: { students: true } } },
    });
    return NextResponse.json({ section }, { status: 201 });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return NextResponse.json({ error: "That section already exists." }, { status: 409 });
    }
    throw e;
  }
}
