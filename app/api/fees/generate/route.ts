import { NextRequest, NextResponse } from "next/server";
import { FeeStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { badRequest, requireScope } from "@/lib/api-auth";
import { createAuditLog } from "@/lib/audit";
import { ADMIN_ROLES, scopeWhere } from "@/lib/scope";

const generateSchema = z.object({
  month: z.number().int().min(1).max(12),
  year: z.number().int().min(2020).max(2100),
  classId: z.string().optional(),
});

/**
 * Creates the month's unpaid fee records from each class's fee structure,
 * plus a "Transport" line for students on a van route. Standing concessions
 * (sibling, merit…) are taken off before the bill is created.
 * Works for one branch or — in the owner's "All branches" view — for every
 * branch at once. Existing records for the same month are never duplicated.
 */
export async function POST(req: NextRequest) {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;
  const { scope } = ctx;

  const parsed = generateSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest(parsed.error.flatten());

  const { month, year, classId } = parsed.data;
  const where = scopeWhere(scope);

  const monthStart = new Date(Date.UTC(year, month - 1, 1));
  const [structures, students, existing, concessions] = await Promise.all([
    prisma.feeStructure.findMany({ where: { ...where, ...(classId ? { classId } : {}) } }),
    prisma.student.findMany({
      where: { ...where, status: "ACTIVE", ...(classId ? { classId } : {}) },
      select: { id: true, classId: true, branchId: true, transportRoute: { select: { monthlyFare: true } } },
    }),
    prisma.fee.findMany({
      where: { ...where, month, year },
      select: { studentId: true, type: true },
    }),
    prisma.feeConcession.findMany({
      where: { ...where, OR: [{ validUntil: null }, { validUntil: { gte: monthStart } }] },
      select: { studentId: true, feeType: true, amount: true },
    }),
  ]);
  const concessionOf = new Map(concessions.map((c) => [`${c.studentId}:${c.feeType}`, c.amount]));

  const already = new Set(existing.map((f) => `${f.studentId}:${f.type}`));
  const byClass = new Map<string, typeof structures>();
  for (const s of structures) {
    byClass.set(s.classId, [...(byClass.get(s.classId) ?? []), s]);
  }

  const data = students.flatMap((student) => {
    const lines = (student.classId ? byClass.get(student.classId) ?? [] : []).map((s) => ({ type: s.type, amount: s.amount }));
    if (student.transportRoute && !lines.some((l) => l.type === "Transport")) {
      lines.push({ type: "Transport", amount: student.transportRoute.monthlyFare });
    }
    return lines
      .filter((line) => !already.has(`${student.id}:${line.type}`))
      .map((line) => ({
        studentId: student.id,
        type: line.type,
        amount: Math.max(0, line.amount - (concessionOf.get(`${student.id}:${line.type}`) ?? 0)),
        month,
        year,
        status: FeeStatus.UNPAID,
        schoolId: scope.schoolId,
        branchId: student.branchId,
      }))
      // A full concession means nothing to bill.
      .filter((fee) => fee.amount > 0);
  });

  const { count } = data.length ? await prisma.fee.createMany({ data, skipDuplicates: true }) : { count: 0 };

  await createAuditLog({
    userId: scope.userId,
    action: "GENERATE_FEES",
    table: "Fee",
    newValue: { month, year, created: count },
    schoolId: scope.schoolId,
    branchId: scope.branchId,
  });

  return NextResponse.json({ success: true, created: count });
}
