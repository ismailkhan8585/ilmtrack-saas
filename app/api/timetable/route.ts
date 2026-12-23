import { NextRequest, NextResponse } from "next/server";
import { Prisma, UserRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { badRequest, notFound, requireScope } from "@/lib/api-auth";
import { ADMIN_ROLES, scopeWhere } from "@/lib/scope";

const slotSchema = z.object({
  classId: z.string(),
  day: z.number().int().min(0).max(6),
  period: z.number().int().min(1).max(12),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  subjectId: z.string(),
  teacherId: z.string().optional(),
});

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const slotInclude = {
  subject: { select: { name: true } },
  teacher: { include: { user: { select: { name: true } } } },
  class: { select: { name: true } },
} satisfies Prisma.TimetableInclude;

export async function GET(req: NextRequest) {
  const ctx = await requireScope([...ADMIN_ROLES, UserRole.TEACHER, UserRole.STUDENT]);
  if ("error" in ctx) return ctx.error;

  const classId = req.nextUrl.searchParams.get("classId");
  const teacherId = req.nextUrl.searchParams.get("teacherId");

  const slots = await prisma.timetable.findMany({
    where: {
      ...scopeWhere(ctx.scope),
      ...(classId ? { classId } : {}),
      ...(teacherId ? { teacherId } : {}),
    },
    include: slotInclude,
    orderBy: [{ day: "asc" }, { period: "asc" }],
  });

  return NextResponse.json({ slots, days: DAYS });
}

export async function POST(req: NextRequest) {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;

  const parsed = slotSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest(parsed.error.flatten());
  const data = parsed.data;

  if (data.endTime <= data.startTime) return badRequest("End time must be after start time.");

  const cls = await prisma.class.findFirst({
    where: { id: data.classId, ...scopeWhere(ctx.scope) },
    select: { branchId: true },
  });
  if (!cls) return notFound("Class not found in this branch");

  const [subject, teacher, clash, teacherBusy] = await Promise.all([
    prisma.subject.findFirst({ where: { id: data.subjectId, branchId: cls.branchId }, select: { id: true } }),
    data.teacherId
      ? prisma.teacher.findFirst({ where: { id: data.teacherId, branchId: cls.branchId }, select: { id: true } })
      : Promise.resolve(null),
    prisma.timetable.findFirst({
      where: { classId: data.classId, day: data.day, period: data.period },
      select: { id: true },
    }),
    data.teacherId
      ? prisma.timetable.findFirst({
          where: { teacherId: data.teacherId, day: data.day, period: data.period },
          select: { class: { select: { name: true } } },
        })
      : Promise.resolve(null),
  ]);
  if (!subject) return badRequest("Subject does not belong to this branch.");
  if (data.teacherId && !teacher) return badRequest("Teacher does not belong to this branch.");
  if (clash) return NextResponse.json({ error: "That period is already filled." }, { status: 409 });
  if (teacherBusy) {
    return NextResponse.json(
      { error: `This teacher already teaches ${teacherBusy.class.name} in that period.` },
      { status: 409 }
    );
  }

  try {
    const slot = await prisma.timetable.create({
      data: {
        ...data,
        teacherId: data.teacherId || undefined,
        schoolId: ctx.scope.schoolId,
        branchId: cls.branchId,
      },
      include: slotInclude,
    });
    return NextResponse.json({ slot }, { status: 201 });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return NextResponse.json({ error: "That period was just filled, or the teacher is busy then." }, { status: 409 });
    }
    throw e;
  }
}

export async function DELETE(req: NextRequest) {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return badRequest("id required");

  const { count } = await prisma.timetable.deleteMany({ where: { id, ...scopeWhere(ctx.scope) } });
  if (count === 0) return notFound();

  return NextResponse.json({ success: true });
}
