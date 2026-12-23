import { NextRequest, NextResponse } from "next/server";
import { PaymentMethod, SalaryStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { badRequest, requireScope } from "@/lib/api-auth";
import { createAuditLog } from "@/lib/audit";
import { ADMIN_ROLES, scopeWhere } from "@/lib/scope";

const periodSchema = z.object({
  month: z.coerce.number().int().min(1).max(12),
  year: z.coerce.number().int().min(2020).max(2100),
});

const slipSelect = {
  id: true,
  month: true,
  year: true,
  basic: true,
  allowances: true,
  deductions: true,
  netPay: true,
  status: true,
  paidAt: true,
  method: true,
  note: true,
  staff: { select: { id: true, name: true, designation: true, department: true, bankAccount: true } },
  branch: { select: { name: true } },
} as const;

/** Slips for a month, plus how many active staff have none yet. */
export async function GET(req: NextRequest) {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;
  const parsed = periodSchema.safeParse(Object.fromEntries(req.nextUrl.searchParams));
  if (!parsed.success) return badRequest("month and year required");
  const { month, year } = parsed.data;
  const where = scopeWhere(ctx.scope);

  const [slips, missing] = await Promise.all([
    prisma.salarySlip.findMany({
      where: { ...where, month, year },
      select: slipSelect,
      orderBy: [{ status: "desc" }, { staff: { name: "asc" } }],
    }),
    prisma.staff.count({
      where: { ...where, status: { not: "RESIGNED" }, salarySlips: { none: { month, year } } },
    }),
  ]);

  return NextResponse.json({ slips, missing });
}

const actionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("generate"), month: z.number().int().min(1).max(12), year: z.number().int().min(2020).max(2100) }),
  z.object({
    action: z.literal("pay"),
    ids: z.array(z.string()).min(1),
    method: z.nativeEnum(PaymentMethod).default(PaymentMethod.BANK),
  }),
  z.object({
    action: z.literal("adjust"),
    id: z.string(),
    allowances: z.number().int().min(0),
    deductions: z.number().int().min(0),
    note: z.string().trim().max(200).optional(),
  }),
]);

export async function POST(req: NextRequest) {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;
  const { scope } = ctx;
  const parsed = actionSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest(parsed.error.flatten());
  const body = parsed.data;
  const where = scopeWhere(scope);

  if (body.action === "generate") {
    // One slip per active employee; absences without approved leave are
    // deducted at basic ÷ 30 per day.
    const { month, year } = body;
    const from = new Date(Date.UTC(year, month - 1, 1));
    const to = new Date(Date.UTC(year, month, 0));
    const staff = await prisma.staff.findMany({
      where: { ...where, status: { not: "RESIGNED" }, salarySlips: { none: { month, year } } },
      select: {
        id: true,
        salary: true,
        branchId: true,
        _count: { select: { attendances: { where: { status: "ABSENT", date: { gte: from, lte: to } } } } },
      },
    });
    const data = staff.map((s) => {
      const deductions = Math.round((s.salary / 30) * s._count.attendances);
      return {
        staffId: s.id,
        month,
        year,
        basic: s.salary,
        allowances: 0,
        deductions,
        netPay: Math.max(0, s.salary - deductions),
        note: s._count.attendances ? `${s._count.attendances} unpaid absence(s)` : null,
        schoolId: scope.schoolId,
        branchId: s.branchId,
      };
    });
    const { count } = data.length ? await prisma.salarySlip.createMany({ data, skipDuplicates: true }) : { count: 0 };
    await createAuditLog({ userId: scope.userId, action: "GENERATE_PAYROLL", table: "SalarySlip", newValue: { month, year, count }, schoolId: scope.schoolId, branchId: scope.branchId });
    return NextResponse.json({ created: count });
  }

  if (body.action === "pay") {
    const { count } = await prisma.salarySlip.updateMany({
      where: { ...where, id: { in: body.ids }, status: SalaryStatus.UNPAID },
      data: { status: SalaryStatus.PAID, paidAt: new Date(), method: body.method },
    });
    await createAuditLog({ userId: scope.userId, action: "PAY_SALARIES", table: "SalarySlip", newValue: { ids: body.ids, count }, schoolId: scope.schoolId, branchId: scope.branchId });
    return NextResponse.json({ paid: count });
  }

  const slip = await prisma.salarySlip.findFirst({ where: { ...where, id: body.id }, select: { basic: true, status: true } });
  if (!slip) return NextResponse.json({ error: "Slip not found" }, { status: 404 });
  if (slip.status === SalaryStatus.PAID) return badRequest("This salary is already paid.");
  const updated = await prisma.salarySlip.update({
    where: { id: body.id },
    data: {
      allowances: body.allowances,
      deductions: body.deductions,
      netPay: Math.max(0, slip.basic + body.allowances - body.deductions),
      note: body.note || null,
    },
    select: slipSelect,
  });
  return NextResponse.json({ slip: updated });
}
