import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { notFound, requireScope } from "@/lib/api-auth";
import { canAccessStudent } from "@/lib/scope";

type Params = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, { params }: Params) {
  const ctx = await requireScope();
  if ("error" in ctx) return ctx.error;
  const { id } = await params;

  if (!(await canAccessStudent(ctx.scope, id))) return notFound();

  const days = Math.min(Number(req.nextUrl.searchParams.get("days") ?? 60) || 60, 365);
  const from = new Date();
  from.setDate(from.getDate() - days);

  const attendances = await prisma.attendance.findMany({
    where: { studentId: id, date: { gte: from } },
    orderBy: { date: "desc" },
  });

  const present = attendances.filter((a) => a.status === "PRESENT" || a.status === "LATE").length;

  return NextResponse.json({
    summary: {
      total: attendances.length,
      present,
      absent: attendances.filter((a) => a.status === "ABSENT").length,
      leave: attendances.filter((a) => a.status === "LEAVE").length,
      rate: attendances.length ? Math.round((present / attendances.length) * 100) : null,
    },
    attendances: attendances.map((a) => ({ date: a.date.toISOString(), status: a.status })),
  });
}
