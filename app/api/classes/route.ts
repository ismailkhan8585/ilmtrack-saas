import { NextRequest, NextResponse } from "next/server";
import { Prisma, UserRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { badRequest, requireBranch, requireScope } from "@/lib/api-auth";
import { ADMIN_ROLES, scopeWhere } from "@/lib/scope";

const classSchema = z.object({ name: z.string().trim().min(1, "Class name is required") });

export async function GET() {
  const ctx = await requireScope([...ADMIN_ROLES, UserRole.TEACHER]);
  if ("error" in ctx) return ctx.error;

  const classes = await prisma.class.findMany({
    where: scopeWhere(ctx.scope),
    include: {
      branch: { select: { name: true } },
      sections: { include: { _count: { select: { students: true } } }, orderBy: { name: "asc" } },
      _count: { select: { students: true } },
    },
    orderBy: [{ branch: { name: "asc" } }, { name: "asc" }],
  });

  return NextResponse.json({ classes });
}

export async function POST(req: NextRequest) {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;
  const branch = requireBranch(ctx.scope);
  if ("error" in branch) return branch.error;

  const parsed = classSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest(parsed.error.flatten());

  try {
    const cls = await prisma.class.create({
      data: { name: parsed.data.name, schoolId: ctx.scope.schoolId, branchId: branch.branchId },
      include: { branch: { select: { name: true } } },
    });
    return NextResponse.json({ class: cls }, { status: 201 });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return NextResponse.json(
        { error: `"${parsed.data.name}" already exists in this branch.` },
        { status: 409 }
      );
    }
    throw e;
  }
}
