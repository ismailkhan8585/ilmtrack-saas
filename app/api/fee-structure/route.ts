import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, getSchoolIdFromSession } from "@/lib/api-auth";
import { z } from "zod";

const structureSchema = z.object({
  classId: z.string(),
  type: z.string().min(1),
  amount: z.number().positive(),
});

export async function GET(req: NextRequest) {
  const { session, error } = await requireAuth([UserRole.SCHOOL_ADMIN]);
  if (error) return error;

  const schoolId = getSchoolIdFromSession(session!);
  if (!schoolId) return NextResponse.json({ error: "No school" }, { status: 400 });

  const classId = req.nextUrl.searchParams.get("classId");

  const structures = await prisma.feeStructure.findMany({
    where: { schoolId, ...(classId ? { classId } : {}) },
    include: { class: { select: { name: true } } },
    orderBy: [{ class: { name: "asc" } }, { type: "asc" }],
  });

  return NextResponse.json({ structures });
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireAuth([UserRole.SCHOOL_ADMIN]);
  if (error) return error;

  const schoolId = getSchoolIdFromSession(session!);
  if (!schoolId) return NextResponse.json({ error: "No school" }, { status: 400 });

  const parsed = structureSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const structure = await prisma.feeStructure.create({
    data: { ...parsed.data, schoolId },
    include: { class: true },
  });

  return NextResponse.json({ structure }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const { session, error } = await requireAuth([UserRole.SCHOOL_ADMIN]);
  if (error) return error;

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const schoolId = getSchoolIdFromSession(session!);
  await prisma.feeStructure.deleteMany({ where: { id, schoolId: schoolId! } });

  return NextResponse.json({ success: true });
}
