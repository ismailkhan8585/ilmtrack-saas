import { NextRequest, NextResponse } from "next/server";
import { PromotionOutcome } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { badRequest, notFound, requireScope } from "@/lib/api-auth";
import { createAuditLog } from "@/lib/audit";
import { ADMIN_ROLES, scopeWhere } from "@/lib/scope";
import { toDateInputValue } from "@/lib/utils";

/** Active students of a class with their section, for the promotion sheet. */
export async function GET(req: NextRequest) {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;
  const classId = req.nextUrl.searchParams.get("classId");
  if (!classId) return badRequest("classId required");

  const cls = await prisma.class.findFirst({ where: { id: classId, ...scopeWhere(ctx.scope) }, select: { id: true } });
  if (!cls) return notFound("Class not found");

  const students = await prisma.student.findMany({
    where: { classId, status: "ACTIVE" },
    orderBy: [{ section: { name: "asc" } }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      studentId: true,
      section: { select: { name: true } },
      // Latest results give a hint for who might be held back.
      results: { select: { marksObtained: true, totalMarks: true }, orderBy: { createdAt: "desc" }, take: 12 },
    },
  });

  return NextResponse.json({
    students: students.map(({ results, ...s }) => {
      const total = results.reduce((t, r) => t + r.totalMarks, 0);
      return { ...s, percent: total ? Math.round((results.reduce((t, r) => t + r.marksObtained, 0) / total) * 100) : null };
    }),
  });
}

const promoteSchema = z.object({
  fromClassId: z.string().min(1),
  toClassId: z.string().optional(),
  students: z
    .array(z.object({ id: z.string(), outcome: z.nativeEnum(PromotionOutcome) }))
    .min(1, "No students selected"),
});

export async function POST(req: NextRequest) {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;
  const { scope } = ctx;

  const parsed = promoteSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest(parsed.error.flatten());
  const { fromClassId, toClassId, students } = parsed.data;

  const [from, to, session] = await Promise.all([
    prisma.class.findFirst({ where: { id: fromClassId, ...scopeWhere(scope) }, select: { id: true, name: true, branchId: true } }),
    toClassId
      ? prisma.class.findFirst({
          where: { id: toClassId, ...scopeWhere(scope) },
          select: { id: true, name: true, branchId: true, sections: { select: { id: true, name: true } } },
        })
      : Promise.resolve(null),
    prisma.academicSession.findFirst({ where: { schoolId: scope.schoolId, isCurrent: true }, select: { id: true } }),
  ]);
  if (!from) return notFound("Class not found");
  if (toClassId && (!to || to.branchId !== from.branchId)) return badRequest("Choose a class at the same campus.");
  if (students.some((s) => s.outcome === "PROMOTED") && !to) return badRequest("Choose the class to promote into.");

  const current = await prisma.student.findMany({
    where: { id: { in: students.map((s) => s.id) }, classId: fromClassId, status: "ACTIVE" },
    select: { id: true, section: { select: { name: true } } },
  });
  const sectionOf = new Map(current.map((s) => [s.id, s.section?.name]));
  const today = new Date(toDateInputValue());
  const base = { schoolId: scope.schoolId, branchId: from.branchId, sessionId: session?.id };

  const ops = students
    .filter((s) => sectionOf.has(s.id))
    .flatMap((s) => {
      const history = prisma.studentPromotion.create({
        data: {
          studentId: s.id,
          fromClassName: from.name,
          toClassName: s.outcome === "PROMOTED" ? to!.name : s.outcome === "DETAINED" ? from.name : null,
          outcome: s.outcome,
          ...base,
        },
      });
      if (s.outcome === "PROMOTED") {
        // Keep the same section letter when the new class has one.
        const section = to!.sections.find((x) => x.name === sectionOf.get(s.id));
        return [history, prisma.student.update({ where: { id: s.id }, data: { classId: to!.id, sectionId: section?.id ?? null } })];
      }
      if (s.outcome === "GRADUATED") {
        return [
          history,
          prisma.student.update({ where: { id: s.id }, data: { status: "GRADUATED", leftAt: today, leavingReason: `Passed out from ${from.name}` } }),
        ];
      }
      return [history];
    });

  await prisma.$transaction(ops);

  const summary = Object.fromEntries(
    (["PROMOTED", "DETAINED", "GRADUATED"] as const).map((o) => [o, students.filter((s) => s.outcome === o && sectionOf.has(s.id)).length])
  );
  await createAuditLog({
    userId: scope.userId,
    action: "PROMOTE",
    table: "Student",
    newValue: { from: from.name, to: to?.name, ...summary },
    schoolId: scope.schoolId,
    branchId: from.branchId,
  });
  return NextResponse.json(summary);
}
