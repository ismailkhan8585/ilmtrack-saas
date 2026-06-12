import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, getSchoolIdFromSession } from "@/lib/api-auth";
import { hashPassword } from "@/lib/auth";
import { z } from "zod";

const teacherSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6).optional(),
  qualification: z.string().optional(),
  subjects: z.array(z.string()).optional(),
  salary: z.number().optional(),
});

export async function GET() {
  const { session, error } = await requireAuth([UserRole.SCHOOL_ADMIN, UserRole.TEACHER]);
  if (error) return error;

  const schoolId = getSchoolIdFromSession(session!);
  if (!schoolId) return NextResponse.json({ error: "No school" }, { status: 400 });

  const teachers = await prisma.teacher.findMany({
    where: { schoolId },
    include: {
      user: { select: { id: true, name: true, email: true, photo: true } },
      sections: { include: { class: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ teachers });
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireAuth([UserRole.SCHOOL_ADMIN]);
  if (error) return error;

  const schoolId = getSchoolIdFromSession(session!);
  if (!schoolId) return NextResponse.json({ error: "No school" }, { status: 400 });

  const parsed = teacherSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { name, email, password, qualification, subjects, salary } = parsed.data;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "Email already in use" }, { status: 400 });
  }

  const hashed = await hashPassword(password ?? "password123");
  const user = await prisma.user.create({
    data: { name, email, password: hashed, role: UserRole.TEACHER, schoolId },
  });

  const teacher = await prisma.teacher.create({
    data: {
      userId: user.id,
      schoolId,
      qualification,
      subjects: subjects ?? [],
      salary,
      joiningDate: new Date(),
    },
    include: { user: { select: { id: true, name: true, email: true } } },
  });

  return NextResponse.json({ teacher }, { status: 201 });
}
