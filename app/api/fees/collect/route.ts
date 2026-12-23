import { NextRequest, NextResponse } from "next/server";
import { FeeStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { badRequest, requireScope } from "@/lib/api-auth";
import { feeCollectSchema } from "@/lib/validations";
import { createAuditLog } from "@/lib/audit";
import { ADMIN_ROLES, scopeWhere } from "@/lib/scope";

class AlreadyPaidError extends Error {}

/** Split a whole-rupee discount across lines in proportion to their amounts. */
function allocateDiscount(amounts: number[], discount: number): number[] {
  const subtotal = amounts.reduce((s, a) => s + a, 0);
  if (!discount || !subtotal) return amounts.map(() => 0);
  const shares = amounts.map((a) => Math.floor((a * discount) / subtotal));
  let remainder = discount - shares.reduce((s, x) => s + x, 0);
  for (let i = 0; remainder > 0; i = (i + 1) % shares.length) {
    if (shares[i] < amounts[i]) {
      shares[i]++;
      remainder--;
    }
  }
  return shares;
}

export async function POST(req: NextRequest) {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;
  const { scope, session } = ctx;

  const parsed = feeCollectSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest(parsed.error.flatten());
  const { studentId, feeIds, discount, paymentMethod, note } = parsed.data;

  const fees = await prisma.fee.findMany({
    where: { id: { in: feeIds }, studentId, status: { not: FeeStatus.PAID }, ...scopeWhere(scope) },
    orderBy: [{ year: "asc" }, { month: "asc" }],
  });
  if (fees.length !== new Set(feeIds).size) {
    return badRequest("Some fees were not found or are already paid.");
  }
  const branchIds = new Set(fees.map((f) => f.branchId));
  if (branchIds.size > 1) {
    return badRequest("These fees belong to different campuses. Please collect them separately.");
  }
  const branchId = fees[0].branchId;

  const subtotal = fees.reduce((sum, f) => sum + f.amount, 0);
  if (discount > subtotal) return badRequest("Discount cannot exceed the amount due.");
  const shares = allocateDiscount(fees.map((f) => f.amount), discount);
  const paidAt = new Date();

  try {
    const payment = await prisma.$transaction(async (tx) => {
      const branch = await tx.branch.update({
        where: { id: branchId },
        data: { receiptSeq: { increment: 1 } },
        select: { code: true, receiptSeq: true },
      });
      const receiptNumber = `${branch.code}-${paidAt.getFullYear()}-${String(branch.receiptSeq).padStart(6, "0")}`;

      const created = await tx.payment.create({
        data: {
          receiptNumber,
          studentId,
          subtotal,
          discount,
          amount: subtotal - discount,
          method: paymentMethod,
          note: note || undefined,
          paidAt,
          collectedById: session.user.id,
          schoolId: scope.schoolId,
          branchId,
        },
      });

      for (const [i, fee] of fees.entries()) {
        const { count } = await tx.fee.updateMany({
          where: { id: fee.id, status: { not: FeeStatus.PAID } },
          data: { status: FeeStatus.PAID, paidAt, discount: shares[i], paymentId: created.id },
        });
        // Someone else collected this line a moment ago — undo everything.
        if (count !== 1) throw new AlreadyPaidError();
      }
      return created;
    });

    await createAuditLog({
      userId: session.user.id,
      action: "COLLECT_FEE",
      table: "Payment",
      recordId: payment.id,
      newValue: { receiptNumber: payment.receiptNumber, amount: payment.amount, feeIds, studentId, method: paymentMethod },
      schoolId: scope.schoolId,
      branchId,
    });

    return NextResponse.json({
      success: true,
      paymentId: payment.id,
      receiptNumber: payment.receiptNumber,
      subtotal,
      discount,
      total: payment.amount,
      paidAt: paidAt.toISOString(),
    });
  } catch (e) {
    if (e instanceof AlreadyPaidError) {
      return NextResponse.json({ error: "Some of these fees were just paid. Refresh and try again." }, { status: 409 });
    }
    throw e;
  }
}
