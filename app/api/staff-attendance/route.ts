import { NextRequest, NextResponse } from "next/server";
import { AttendanceStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { badRequest, requireBranch, requireScope } from "@/lib/api-auth";
import { ADMIN_ROLES } from "@/lib/scope";

const dateRe = /^\d{4}-\d{2}-\d{2}$/;

const saveSchema = z.object({
  date: z.string().regex(dateRe, "Date must be YYYY-MM-DD"),
  records: z
    .array(
      z.object({
        staffId: z.string().min(1),
        status: z.nativeEnum(AttendanceStatus),
        checkIn: z.string().regex(/^\d{2}:\d{2}$/).optional().or(z.literal("")),
        checkOut: z.string().regex(/^\d{2}:\d{2}$/).optional().or(z.literal("")),
      })
    )
    .min(1, "No staff to mark"),
});

/** The day's register: every active employee with any saved mark. */
export async function GET(req: NextRequest) {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;
  const branch = requireBranch(ctx.scope);
  if ("error" in branch) return branch.error;

  const date = req.nextUrl.searchParams.get("date") ?? "";
  if (!dateRe.test(date)) return badRequest("date required");

  const staff = await prisma.staff.findMany({
    where: { branchId: branch.branchId, status: { not: "RESIGNED" } },
    orderBy: [{ department: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      designation: true,
      department: true,
      status: true,
      attendances: { where: { date: new Date(date) }, select: { status: true, checkIn: true, checkOut: true } },
    },
  });

  return NextResponse.json({
    staff: staff.map(({ attendances, ...s }) => ({ ...s, record: attendances[0] ?? null })),
  });
}

export async function POST(req: NextRequest) {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;
  const branch = requireBranch(ctx.scope);
  if ("error" in branch) return branch.error;

  const parsed = saveSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest(parsed.error.flatten());
  const { records } = parsed.data;
  const date = new Date(parsed.data.date);

  const valid = await prisma.staff.count({
    where: { id: { in: records.map((r) => r.staffId) }, branchId: branch.branchId },
  });
  if (valid !== new Set(records.map((r) => r.staffId)).size) return badRequest("Some staff are not at this campus");

  const base = { schoolId: ctx.scope.schoolId, branchId: branch.branchId };
  await prisma.$transaction(
    records.map((r) => {
      const times = { checkIn: r.checkIn || null, checkOut: r.checkOut || null };
      return prisma.staffAttendance.upsert({
        where: { staffId_date: { staffId: r.staffId, date } },
        create: { staffId: r.staffId, date, status: r.status, ...times, ...base },
        update: { status: r.status, ...times },
      });
    })
  );

  return NextResponse.json({ saved: records.length });
}
