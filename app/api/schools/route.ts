import { NextRequest, NextResponse } from "next/server";
import { UserRole, SchoolPlan } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { schoolSchema } from "@/lib/validations";
import { hashPassword } from "@/lib/auth";

export async function GET() {
  const { error } = await requireAuth([UserRole.SUPER_ADMIN]);
  if (error) return error;

  const schools = await prisma.school.findMany({
    include: {
      _count: { select: { students: true, users: true, teachers: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ schools });
}

export async function POST(req: NextRequest) {
  const { error } = await requireAuth([UserRole.SUPER_ADMIN]);
  if (error) return error;

  const body = await req.json();
  const parsed = schoolSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const adminEmail = body.adminEmail as string | undefined;
  const adminName = (body.adminName as string) ?? "School Admin";

  const school = await prisma.school.create({
    data: {
      name: parsed.data.name,
      address: parsed.data.address,
      phone: parsed.data.phone,
      email: parsed.data.email,
      plan: parsed.data.plan as SchoolPlan,
    },
  });

  if (adminEmail) {
    const hashed = await hashPassword((body.adminPassword as string) ?? "password123");
    await prisma.user.create({
      data: {
        name: adminName,
        email: adminEmail,
        password: hashed,
        role: UserRole.SCHOOL_ADMIN,
        schoolId: school.id,
      },
    });
  }

  return NextResponse.json({ school }, { status: 201 });
}
