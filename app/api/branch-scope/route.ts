import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { badRequest, requireAuth } from "@/lib/api-auth";
import { ALL_BRANCHES, BRANCH_COOKIE } from "@/lib/scope";

const schema = z.object({ branchId: z.string().min(1) });

/** Owner's branch switcher: remembers the active branch in a cookie. */
export async function POST(req: NextRequest) {
  const { session, error } = await requireAuth([UserRole.OWNER]);
  if (error) return error;

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return badRequest("branchId required");
  const { branchId } = parsed.data;

  if (branchId !== ALL_BRANCHES) {
    const branch = await prisma.branch.findFirst({
      where: { id: branchId, schoolId: session!.user.schoolId ?? "" },
      select: { id: true },
    });
    if (!branch) return badRequest("Unknown branch");
  }

  const store = await cookies();
  store.set(BRANCH_COOKIE, branchId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 180,
  });

  return NextResponse.json({ success: true, branchId });
}
