import { NextRequest, NextResponse } from "next/server";
import { Prisma, UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { badRequest, checkRateLimit, requireScope } from "@/lib/api-auth";
import { studentSchema } from "@/lib/validations";
import { maskCnic } from "@/lib/utils";
import { createAuditLog } from "@/lib/audit";
import { sanitizeObject } from "@/lib/sanitize";
import { ADMIN_ROLES, BRANCH_REQUIRED_MESSAGE, scopeWhere } from "@/lib/scope";
import { validatePlacement } from "@/lib/students";

export async function GET(req: NextRequest) {
  const ctx = await requireScope([...ADMIN_ROLES, UserRole.TEACHER]);
  if ("error" in ctx) return ctx.error;

  const rateLimited = checkRateLimit(`students-${ctx.scope.userId}`);
  if (rateLimited) return rateLimited;

  const params = req.nextUrl.searchParams;
  const cursor = params.get("cursor");
  const classId = params.get("classId");
  const sectionId = params.get("sectionId");
  const limit = Math.min(parseInt(params.get("limit") ?? "20", 10) || 20, 200);

  const students = await prisma.student.findMany({
    where: {
      ...scopeWhere(ctx.scope),
      ...(classId ? { classId, status: "ACTIVE" } : {}),
      ...(sectionId ? { sectionId } : {}),
    },
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    orderBy: classId ? { name: "asc" } : { createdAt: "desc" },
    select: {
      id: true,
      studentId: true,
      name: true,
      fatherName: true,
      photo: true,
      status: true,
      cnic: true,
      class: { select: { name: true } },
      section: { select: { name: true } },
      branch: { select: { name: true } },
    },
  });

  const hasMore = students.length > limit;
  const items = hasMore ? students.slice(0, limit) : students;

  return NextResponse.json({
    students: items.map((s) => ({ ...s, cnic: maskCnic(s.cnic) })),
    nextCursor: hasMore ? items[items.length - 1]?.id : null,
  });
}


/** A transport route must belong to the student's campus. */
async function validateRoute(branchId: string, routeId: string | undefined) {
  if (!routeId) return null;
  const route = await prisma.transportRoute.findFirst({ where: { id: routeId, branchId }, select: { id: true } });
  return route ? null : "That transport route is not at this campus.";
}

export async function POST(req: NextRequest) {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;
  const { scope, session } = ctx;

  const parsed = studentSchema.safeParse(sanitizeObject(await req.json()));
  if (!parsed.success) return badRequest(parsed.error.flatten());

  const { branchId: requestedBranch, enquiryId, leftAt, transportRouteId, ...data } = parsed.data;

  // Branch admins enrol into their own branch; the owner may pick any branch.
  const branchId = scope.isOwner ? requestedBranch || scope.branchId : scope.branchId;
  if (!branchId) {
    return NextResponse.json({ error: BRANCH_REQUIRED_MESSAGE, code: "BRANCH_REQUIRED" }, { status: 400 });
  }

  const placementError =
    (await validatePlacement(scope.schoolId, branchId, data.classId, data.sectionId)) ??
    (await validateRoute(branchId, transportRouteId));
  if (placementError) return badRequest(placementError);

  try {
    const student = await prisma.student.create({
      data: {
        ...data,
        classId: data.classId || undefined,
        sectionId: data.sectionId || undefined,
        schoolId: scope.schoolId,
        branchId,
        dob: data.dob ? new Date(data.dob) : undefined,
        admissionDate: data.admissionDate ? new Date(data.admissionDate) : undefined,
        leftAt: leftAt ? new Date(leftAt) : undefined,
        transportRouteId: transportRouteId || undefined,
      },
    });

    if (enquiryId) {
      await prisma.admissionEnquiry.updateMany({
        where: { id: enquiryId, schoolId: scope.schoolId },
        data: { status: "ADMITTED" },
      });
    }

    await createAuditLog({
      userId: session.user.id,
      action: "CREATE",
      table: "Student",
      recordId: student.id,
      newValue: { studentId: student.studentId, name: student.name },
      schoolId: scope.schoolId,
      branchId,
    });

    return NextResponse.json(
      { student: { ...student, cnic: maskCnic(student.cnic) } },
      { status: 201 }
    );
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return NextResponse.json(
        { error: `Admission number ${data.studentId} is already in use.` },
        { status: 409 }
      );
    }
    throw e;
  }
}
