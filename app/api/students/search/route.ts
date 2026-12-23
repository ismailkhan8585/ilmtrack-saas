import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireScope } from "@/lib/api-auth";
import { ADMIN_ROLES, scopeWhere } from "@/lib/scope";

export async function GET(req: NextRequest) {
  const ctx = await requireScope([...ADMIN_ROLES, UserRole.TEACHER]);
  if ("error" in ctx) return ctx.error;

  const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (q.length < 1) return NextResponse.json({ students: [] });

  const students = await prisma.student.findMany({
    where: {
      ...scopeWhere(ctx.scope),
      status: "ACTIVE",
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { studentId: { contains: q, mode: "insensitive" } },
        { fatherName: { contains: q, mode: "insensitive" } },
        { phone: { contains: q } },
      ],
    },
    take: 10,
    orderBy: { name: "asc" },
    select: {
      id: true,
      studentId: true,
      name: true,
      fatherName: true,
      photo: true,
      class: { select: { name: true } },
      section: { select: { name: true } },
      branch: { select: { name: true } },
    },
  });

  return NextResponse.json({ students });
}
