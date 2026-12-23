import { NextResponse } from "next/server";
import { FeeStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireScope } from "@/lib/api-auth";
import { ADMIN_ROLES, scopeWhere } from "@/lib/scope";

export async function GET() {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;

  const unpaidFees = await prisma.fee.findMany({
    where: { ...scopeWhere(ctx.scope), status: { not: FeeStatus.PAID } },
    include: {
      student: {
        select: {
          id: true,
          name: true,
          studentId: true,
          phone: true,
          fatherName: true,
          class: { select: { name: true } },
          branch: { select: { name: true } },
        },
      },
    },
    orderBy: [{ year: "asc" }, { month: "asc" }],
  });

  type Entry = {
    student: (typeof unpaidFees)[number]["student"];
    totalDue: number;
    oldest: { month: number; year: number };
    fees: { type: string; month: number; year: number; amount: number }[];
  };
  const byStudent = new Map<string, Entry>();

  for (const fee of unpaidFees) {
    const entry =
      byStudent.get(fee.studentId) ??
      ({
        student: fee.student,
        totalDue: 0,
        oldest: { month: fee.month, year: fee.year },
        fees: [],
      } satisfies Entry);
    entry.totalDue += fee.amount;
    entry.fees.push({ type: fee.type, month: fee.month, year: fee.year, amount: fee.amount });
    byStudent.set(fee.studentId, entry);
  }

  return NextResponse.json({
    defaulters: Array.from(byStudent.values()).sort((a, b) => b.totalDue - a.totalDue),
  });
}
