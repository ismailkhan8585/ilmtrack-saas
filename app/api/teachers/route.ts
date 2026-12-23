import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { badRequest, requireBranch, requireScope } from "@/lib/api-auth";
import { hashPassword } from "@/lib/auth";
import { createAuditLog } from "@/lib/audit";
import { ADMIN_ROLES, scopeWhere } from "@/lib/scope";

const DEFAULT_PASSWORD = "password123";

const teacherSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  email: z.string().trim().toLowerCase().email("Valid email required"),
  password: z.string().min(8).optional(),
  qualification: z.string().trim().optional(),
  subjects: z.array(z.string().trim().min(1)).optional(),
  salary: z.number().int("Use whole rupees").nonnegative().optional(),
  phone: z.string().trim().max(20).optional(),
});

export async function GET() {
  const ctx = await requireScope([...ADMIN_ROLES, UserRole.TEACHER]);
  if ("error" in ctx) return ctx.error;

  const teachers = await prisma.teacher.findMany({
    where: scopeWhere(ctx.scope),
    include: {
      user: { select: { id: true, name: true, email: true, photo: true } },
      branch: { select: { name: true } },
      sections: { include: { class: { select: { name: true } } } },
      staff: { select: { salary: true, designation: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ teachers });
}

export async function POST(req: NextRequest) {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;
  const branch = requireBranch(ctx.scope);
  if ("error" in branch) return branch.error;
  const { scope } = ctx;

  const parsed = teacherSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest(parsed.error.flatten());

  const { name, email, password, qualification, subjects, salary, phone } = parsed.data;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "That email is already in use." }, { status: 409 });
  }

  const hashed = await hashPassword(password ?? DEFAULT_PASSWORD);

  const teacher = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name,
        email,
        password: hashed,
        role: UserRole.TEACHER,
        phone: phone || undefined,
        schoolId: scope.schoolId,
        branchId: branch.branchId,
      },
    });
    // Every teacher is also an employee: payroll, staff attendance and leave
    // all work from the Staff record.
    const staff = await tx.staff.create({
      data: {
        name,
        designation: "Teacher",
        department: "Academics",
        email,
        phone: phone || undefined,
        salary: salary ?? 0,
        schoolId: scope.schoolId,
        branchId: branch.branchId,
      },
    });
    return tx.teacher.create({
      data: {
        userId: user.id,
        staffId: staff.id,
        schoolId: scope.schoolId,
        branchId: branch.branchId,
        qualification: qualification || undefined,
        subjects: subjects ?? [],
      },
      include: {
        user: { select: { id: true, name: true, email: true, photo: true } },
        branch: { select: { name: true } },
        sections: { include: { class: { select: { name: true } } } },
        staff: { select: { salary: true, designation: true } },
      },
    });
  });

  await createAuditLog({
    userId: scope.userId,
    action: "CREATE",
    table: "Teacher",
    recordId: teacher.id,
    newValue: { name, email },
    schoolId: scope.schoolId,
    branchId: branch.branchId,
  });

  return NextResponse.json(
    { teacher, temporaryPassword: password ? undefined : DEFAULT_PASSWORD },
    { status: 201 }
  );
}
