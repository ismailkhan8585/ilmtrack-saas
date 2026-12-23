import { NextRequest, NextResponse } from "next/server";
import { Prisma, UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { badRequest, requireScope, demoBlocked } from "@/lib/api-auth";
import { hashPassword } from "@/lib/auth";
import { createAuditLog } from "@/lib/audit";
import { branchSchema } from "@/lib/validations";
import { ADMIN_ROLES } from "@/lib/scope";
import { branchListInclude } from "@/lib/branches";

export async function GET() {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;
  const { scope } = ctx;

  const branches = await prisma.branch.findMany({
    where: {
      schoolId: scope.schoolId,
      // Branch admins only see their own branch.
      ...(scope.isOwner ? {} : { id: scope.branchId ?? "" }),
    },
    include: branchListInclude,
    orderBy: [{ isActive: "desc" }, { createdAt: "asc" }],
  });

  return NextResponse.json({ branches });
}

export async function POST(req: NextRequest) {
  const blocked = demoBlocked();
  if (blocked) return blocked;
  const ctx = await requireScope([UserRole.OWNER]);
  if ("error" in ctx) return ctx.error;
  const { scope } = ctx;

  const parsed = branchSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest(parsed.error.flatten());
  const { admin, ...data } = parsed.data;

  if (admin) {
    const taken = await prisma.user.findUnique({ where: { email: admin.email }, select: { id: true } });
    if (taken) {
      return NextResponse.json({ error: `${admin.email} is already in use.` }, { status: 409 });
    }
  }

  try {
    const branch = await prisma.$transaction(async (tx) => {
      const created = await tx.branch.create({ data: { ...data, schoolId: scope.schoolId } });
      if (admin) {
        await tx.user.create({
          data: {
            name: admin.name,
            email: admin.email,
            password: await hashPassword(admin.password),
            role: UserRole.BRANCH_ADMIN,
            schoolId: scope.schoolId,
            branchId: created.id,
          },
        });
      }
      return tx.branch.findUniqueOrThrow({ where: { id: created.id }, include: branchListInclude });
    });

    await createAuditLog({
      userId: scope.userId,
      action: "CREATE",
      table: "Branch",
      recordId: branch.id,
      newValue: { name: branch.name, code: branch.code, admin: admin?.email },
      schoolId: scope.schoolId,
      branchId: branch.id,
    });

    return NextResponse.json({ branch }, { status: 201 });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return NextResponse.json({ error: `Branch code ${data.code} is already used.` }, { status: 409 });
    }
    throw e;
  }
}
