import { NextResponse } from "next/server";
import { UserRole, FeeStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, getSchoolIdFromSession } from "@/lib/api-auth";

export async function GET() {
  const { session, error } = await requireAuth([UserRole.SCHOOL_ADMIN]);
  if (error) return error;

  const schoolId = getSchoolIdFromSession(session!);
  if (!schoolId) {
    return NextResponse.json({ error: "No school assigned" }, { status: 400 });
  }

  const unpaidFees = await prisma.fee.findMany({
    where: { schoolId, status: FeeStatus.UNPAID },
    include: {
      student: {
        select: {
          id: true,
          name: true,
          studentId: true,
          phone: true,
          class: { select: { name: true } },
        },
      },
    },
    orderBy: [{ year: "asc" }, { month: "asc" }],
  });

  const byStudent = new Map<
    string,
    {
      student: (typeof unpaidFees)[0]["student"];
      totalDue: number;
      fees: { type: string; month: number; year: number; amount: number }[];
    }
  >();

  for (const fee of unpaidFees) {
    const key = fee.studentId;
    const entry = byStudent.get(key) ?? {
      student: fee.student,
      totalDue: 0,
      fees: [],
    };
    entry.totalDue += fee.amount;
    entry.fees.push({
      type: fee.type,
      month: fee.month,
      year: fee.year,
      amount: fee.amount,
    });
    byStudent.set(key, entry);
  }

  return NextResponse.json({
    defaulters: Array.from(byStudent.values()).sort((a, b) => b.totalDue - a.totalDue),
  });
}
