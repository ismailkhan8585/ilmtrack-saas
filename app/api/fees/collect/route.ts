import { NextRequest, NextResponse } from "next/server";
import { FeeStatus, UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, getSchoolIdFromSession } from "@/lib/api-auth";
import { feeCollectSchema } from "@/lib/validations";
import { createAuditLog } from "@/lib/audit";

export async function POST(req: NextRequest) {
  const { session, error } = await requireAuth([UserRole.SCHOOL_ADMIN]);
  if (error) return error;

  const schoolId = getSchoolIdFromSession(session!);
  if (!schoolId) {
    return NextResponse.json({ error: "No school assigned" }, { status: 400 });
  }

  const parsed = feeCollectSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { studentId, feeIds, discount } = parsed.data;

  const fees = await prisma.fee.findMany({
    where: { id: { in: feeIds }, studentId, schoolId },
  });

  if (fees.length !== feeIds.length) {
    return NextResponse.json({ error: "Invalid fee records" }, { status: 400 });
  }

  const subtotal = fees.reduce((sum, f) => sum + f.amount, 0);
  const total = subtotal - discount;
  const paidAt = new Date();
  const receiptNumber = `RCP-${Date.now()}`;

  await prisma.fee.updateMany({
    where: { id: { in: feeIds } },
    data: {
      status: FeeStatus.PAID,
      paidAt,
      discount: discount / feeIds.length,
    },
  });

  await createAuditLog({
    userId: session!.user.id,
    action: "COLLECT_FEE",
    table: "Fee",
    newValue: { feeIds, total, studentId, receiptNumber },
    schoolId,
  });

  return NextResponse.json({
    success: true,
    subtotal,
    total,
    receiptNumber,
    studentId,
    feeIds,
    paidAt: paidAt.toISOString(),
    message: "Fee collected successfully",
  });
}
