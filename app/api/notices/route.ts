import { NextRequest, NextResponse } from "next/server";
import { Prisma, UserRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { badRequest, notFound, requireScope } from "@/lib/api-auth";
import { ADMIN_ROLES, type Scope } from "@/lib/scope";
import { isAdminRole } from "@/lib/routes";

const noticeSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(140),
  body: z.string().trim().min(1, "Message is required"),
  imageUrl: z.string().url().optional(),
  targetRole: z.enum(UserRole).optional(),
  /** "all" = every branch (owner only). Omit to use the active branch. */
  branchId: z.string().optional(),
});

/** Notices visible to the caller: institution-wide ones plus their branch(es). */
async function visibleNoticesWhere(scope: Scope): Promise<Prisma.NoticeWhereInput> {
  const base: Prisma.NoticeWhereInput = { schoolId: scope.schoolId };

  if (isAdminRole(scope.role)) {
    // Owner in "All branches" sees everything; otherwise global + this branch.
    if (!scope.branchId) return base;
    return { ...base, OR: [{ branchId: null }, { branchId: scope.branchId }] };
  }

  let branchIds: string[] = scope.branchId ? [scope.branchId] : [];
  if (scope.role === UserRole.PARENT) {
    const children = await prisma.student.findMany({
      where: { parentId: scope.userId, schoolId: scope.schoolId },
      select: { branchId: true },
    });
    branchIds = [...new Set(children.map((c) => c.branchId))];
  }

  return {
    ...base,
    AND: [
      { OR: [{ branchId: null }, { branchId: { in: branchIds } }] },
      { OR: [{ targetRole: null }, { targetRole: scope.role }] },
    ],
  };
}

export async function GET(req: NextRequest) {
  const ctx = await requireScope();
  if ("error" in ctx) return ctx.error;

  const take = Math.min(Number(req.nextUrl.searchParams.get("take") ?? 50) || 50, 100);

  const notices = await prisma.notice.findMany({
    where: await visibleNoticesWhere(ctx.scope),
    include: { branch: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take,
  });

  return NextResponse.json({ notices });
}

export async function POST(req: NextRequest) {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;
  const { scope } = ctx;

  const parsed = noticeSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest(parsed.error.flatten());

  const { branchId: requested, ...data } = parsed.data;

  // Branch admins can only post to their own branch.
  let branchId: string | null = scope.branchId;
  if (scope.isOwner && requested) {
    if (requested === "all") {
      branchId = null;
    } else {
      const branch = await prisma.branch.findFirst({
        where: { id: requested, schoolId: scope.schoolId },
        select: { id: true },
      });
      if (!branch) return badRequest("Unknown branch");
      branchId = branch.id;
    }
  }

  const notice = await prisma.notice.create({
    data: { ...data, schoolId: scope.schoolId, branchId, authorId: scope.userId },
    include: { branch: { select: { name: true } } },
  });

  return NextResponse.json({ notice }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;
  const { scope } = ctx;

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return badRequest("id required");

  // Owner may remove any notice; branch admins only their branch's notices.
  const { count } = await prisma.notice.deleteMany({
    where: {
      id,
      schoolId: scope.schoolId,
      ...(scope.isOwner ? {} : { branchId: scope.branchId }),
    },
  });
  if (count === 0) return notFound();

  return NextResponse.json({ success: true });
}
