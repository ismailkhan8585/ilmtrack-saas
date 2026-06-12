import { NextResponse } from "next/server";
import { FeeStatus, UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, getSchoolIdFromSession } from "@/lib/api-auth";

export async function GET() {
  const { session, error } = await requireAuth([UserRole.SCHOOL_ADMIN]);
  if (error) return error;

  const schoolId = getSchoolIdFromSession(session!);
  if (!schoolId) return NextResponse.json({ error: "No school" }, { status: 400 });

  const [paid, unpaid, byMonth] = await Promise.all([
    prisma.fee.aggregate({
      where: { schoolId, status: FeeStatus.PAID },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.fee.aggregate({
      where: { schoolId, status: FeeStatus.UNPAID },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.fee.groupBy({
      by: ["month", "year"],
      where: { schoolId, status: FeeStatus.PAID },
      _sum: { amount: true },
      orderBy: [{ year: "desc" }, { month: "desc" }],
      take: 12,
    }),
  ]);

  const recent = await prisma.fee.findMany({
    where: { schoolId, status: FeeStatus.PAID },
    include: {
      student: { select: { name: true, studentId: true } },
    },
    orderBy: { paidAt: "desc" },
    take: 20,
  });

  return NextResponse.json({
    summary: {
      totalCollected: paid._sum.amount ?? 0,
      paidCount: paid._count,
      totalOutstanding: unpaid._sum.amount ?? 0,
      unpaidCount: unpaid._count,
    },
    byMonth: byMonth.map((m) => ({
      month: m.month,
      year: m.year,
      amount: m._sum.amount ?? 0,
    })),
    recentTransactions: recent,
  });
}
