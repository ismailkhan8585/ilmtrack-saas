import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { badRequest, notFound, requireScope } from "@/lib/api-auth";
import { studentSchema } from "@/lib/validations";
import { maskCnic } from "@/lib/utils";
import { createAuditLog } from "@/lib/audit";
import { sanitizeObject } from "@/lib/sanitize";
import { ADMIN_ROLES, scopeWhere, studentAccessWhere } from "@/lib/scope";
import { validatePlacement } from "@/lib/students";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const ctx = await requireScope();
  if ("error" in ctx) return ctx.error;
  const { id } = await params;

  const student = await prisma.student.findFirst({
    where: studentAccessWhere(ctx.scope, id),
    include: {
      class: true,
      section: true,
      branch: { select: { id: true, name: true } },
      results: {
        include: { exam: { select: { id: true, name: true } }, subject: { select: { name: true } } },
        orderBy: [{ exam: { startDate: "desc" } }, { subject: { name: "asc" } }],
      },
    },
  });

  if (!student) return notFound();

  return NextResponse.json({ student: { ...student, cnic: maskCnic(student.cnic) } });
}


/** Optional text: "" clears the column. */
const blank = (v: string | undefined) => (v === undefined ? undefined : v.trim() || null);

/** A transport route must belong to the student's campus. */
async function validateRoute(branchId: string, routeId: string | undefined) {
  if (!routeId) return null;
  const route = await prisma.transportRoute.findFirst({ where: { id: routeId, branchId }, select: { id: true } });
  return route ? null : "That transport route is not at this campus.";
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;
  const { scope, session } = ctx;
  const { id } = await params;

  const parsed = studentSchema.partial().safeParse(sanitizeObject(await req.json()));
  if (!parsed.success) return badRequest(parsed.error.flatten());

  const existing = await prisma.student.findFirst({ where: { id, ...scopeWhere(scope) } });
  if (!existing) return notFound();

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { branchId: requestedBranch, enquiryId, leftAt, transportRouteId, ...data } = parsed.data;

  // Only the owner can transfer a student to another branch.
  const branchId = scope.isOwner && requestedBranch ? requestedBranch : existing.branchId;
  const transferring = branchId !== existing.branchId;

  const classId = data.classId !== undefined ? data.classId || null : transferring ? null : existing.classId;
  const sectionId =
    data.sectionId !== undefined ? data.sectionId || null : transferring ? null : existing.sectionId;

  // A transfer drops the old campus's route unless a new one is chosen.
  const routeId =
    transportRouteId !== undefined ? transportRouteId || null : transferring ? null : existing.transportRouteId;

  const placementError =
    (await validatePlacement(scope.schoolId, branchId, classId, sectionId)) ??
    (await validateRoute(branchId, routeId ?? undefined));
  if (placementError) return badRequest(placementError);

  try {
    const student = await prisma.student.update({
      where: { id },
      data: {
        ...data,
        branchId,
        classId,
        sectionId,
        dob: data.dob ? new Date(data.dob) : undefined,
        admissionDate: data.admissionDate ? new Date(data.admissionDate) : undefined,
        leftAt: leftAt !== undefined ? (leftAt ? new Date(leftAt) : null) : undefined,
        transportRouteId: routeId,
        bloodGroup: blank(data.bloodGroup),
        religion: blank(data.religion),
        fatherCnic: blank(data.fatherCnic),
        fatherOccupation: blank(data.fatherOccupation),
        emergencyPhone: blank(data.emergencyPhone),
        previousSchool: blank(data.previousSchool),
        medicalNotes: blank(data.medicalNotes),
        pickupStop: blank(data.pickupStop),
        leavingReason: blank(data.leavingReason),
      },
    });

    await createAuditLog({
      userId: session.user.id,
      action: transferring ? "TRANSFER" : "UPDATE",
      table: "Student",
      recordId: id,
      oldValue: { name: existing.name, branchId: existing.branchId },
      newValue: { name: student.name, branchId: student.branchId },
      schoolId: scope.schoolId,
      branchId: student.branchId,
    });

    return NextResponse.json({ student: { ...student, cnic: maskCnic(student.cnic) } });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return NextResponse.json({ error: "That admission number is already in use." }, { status: 409 });
    }
    throw e;
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;
  const { scope, session } = ctx;
  const { id } = await params;

  const existing = await prisma.student.findFirst({ where: { id, ...scopeWhere(scope) } });
  if (!existing) return notFound();

  await prisma.student.delete({ where: { id } });

  await createAuditLog({
    userId: session.user.id,
    action: "DELETE",
    table: "Student",
    recordId: id,
    oldValue: { name: existing.name, studentId: existing.studentId },
    schoolId: scope.schoolId,
    branchId: existing.branchId,
  });

  return NextResponse.json({ success: true });
}
