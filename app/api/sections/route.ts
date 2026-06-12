import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, getSchoolIdFromSession } from "@/lib/api-auth";
import { z } from "zod";

const sectionSchema = z.object({
  name: z.string().min(1),
  classId: z.string(),
  teacherId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const { session, error } = await requireAuth([UserRole.SCHOOL_ADMIN]);
  if (error) return error;

  const schoolId = getSchoolIdFromSession(session!);
  if (!schoolId) return NextResponse.json({ error: "No school" }, { status: 400 });

  const parsed = sectionSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const cls = await prisma.class.findFirst({
    where: { id: parsed.data.classId, schoolId },
  });
  if (!cls) return NextResponse.json({ error: "Class not found" }, { status: 404 });

  const section = await prisma.section.create({
    data: parsed.data,
  });

  return NextResponse.json({ section }, { status: 201 });
}
