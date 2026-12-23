import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { badRequest, notFound, requireScope, demoBlocked } from "@/lib/api-auth";
import { createAuditLog } from "@/lib/audit";
import { branchUpdateSchema } from "@/lib/validations";
import { ADMIN_ROLES } from "@/lib/scope";
import { branchListInclude } from "@/lib/branches";

type Params = { params: Promise<{ id: string }> };

/**
 * Owner: edit any branch, including activating/deactivating it.
 * Branch admin: edit the contact details of their own branch.
 */
export async function PATCH(req: NextRequest, { params }: Params) {
  const blocked = demoBlocked();
  if (blocked) return blocked;
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;
  const { scope } = ctx;
  const { id } = await params;

  if (!scope.isOwner && scope.branchId !== id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = branchUpdateSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest(parsed.error.flatten());

  const { isActive, name, ...contact } = parsed.data;
  const data = scope.isOwner ? { ...contact, name, isActive } : contact;

  const existing = await prisma.branch.findFirst({ where: { id, schoolId: scope.schoolId } });
  if (!existing) return notFound();

  const branch = await prisma.branch.update({
    where: { id },
    data,
    include: branchListInclude,
  });

  await createAuditLog({
    userId: scope.userId,
    action: "UPDATE",
    table: "Branch",
    recordId: id,
    oldValue: { name: existing.name, isActive: existing.isActive },
    newValue: { name: branch.name, isActive: branch.isActive },
    schoolId: scope.schoolId,
    branchId: id,
  });

  return NextResponse.json({ branch });
}
