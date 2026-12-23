import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { badRequest, requireScope, demoBlocked } from "@/lib/api-auth";
import { ADMIN_ROLES } from "@/lib/scope";

const blankToUndefined = (v: unknown) => (v === "" ? undefined : v);

const settingsSchema = z.object({
  name: z.string().trim().min(2).optional(),
  tagline: z.preprocess(blankToUndefined, z.string().trim().max(140).optional()),
  address: z.preprocess(blankToUndefined, z.string().trim().optional()),
  phone: z.preprocess(blankToUndefined, z.string().trim().optional()),
  email: z.preprocess(blankToUndefined, z.string().trim().email().optional()),
  website: z.preprocess(blankToUndefined, z.string().trim().url().optional()),
  logo: z.preprocess(blankToUndefined, z.string().trim().url().optional()),
});

export async function GET() {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;

  const school = await prisma.school.findUnique({ where: { id: ctx.scope.schoolId } });
  return NextResponse.json({ school });
}

/** Institution profile — owner only. Branch details live under /api/branches. */
export async function PATCH(req: NextRequest) {
  const blocked = demoBlocked();
  if (blocked) return blocked;
  const ctx = await requireScope([UserRole.OWNER]);
  if ("error" in ctx) return ctx.error;

  const parsed = settingsSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest(parsed.error.flatten());

  const school = await prisma.school.update({
    where: { id: ctx.scope.schoolId },
    data: parsed.data,
  });

  return NextResponse.json({ school });
}
