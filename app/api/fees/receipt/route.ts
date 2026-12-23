import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import React from "react";
import { prisma } from "@/lib/prisma";
import { badRequest, notFound, requireScope } from "@/lib/api-auth";
import { renderPdfToBuffer } from "@/lib/pdf";
import { ReceiptPdf } from "@/components/fees/receipt-pdf";
import { formatDate } from "@/lib/utils";
import { ADMIN_ROLES, studentAccessWhere } from "@/lib/scope";

export const runtime = "nodejs";

const METHOD_LABEL: Record<string, string> = { CASH: "Cash", JAZZCASH: "JazzCash", EASYPAISA: "EasyPaisa", BANK: "Bank transfer" };

/** Receipt PDF for a recorded payment — always reproduces the original figures. */
export async function GET(req: NextRequest) {
  const ctx = await requireScope([...ADMIN_ROLES, UserRole.PARENT, UserRole.STUDENT]);
  if ("error" in ctx) return ctx.error;
  const { scope } = ctx;

  const paymentId = req.nextUrl.searchParams.get("paymentId");
  if (!paymentId) return badRequest("paymentId required");

  const payment = await prisma.payment.findFirst({
    where: { id: paymentId, schoolId: scope.schoolId },
    include: {
      fees: { orderBy: [{ year: "asc" }, { month: "asc" }, { type: "asc" }] },
      branch: true,
      school: true,
    },
  });
  if (!payment) return notFound("Receipt not found");

  // Same visibility rules as the student record itself (branch, parent, own).
  const student = await prisma.student.findFirst({
    where: studentAccessWhere(scope, payment.studentId),
    include: { class: true, section: true },
  });
  if (!student) return notFound("Receipt not found");

  const buffer = await renderPdfToBuffer(
    React.createElement(ReceiptPdf, {
      data: {
        receiptNumber: payment.receiptNumber,
        school: {
          name: payment.school.name,
          logo: payment.school.logo,
          address: payment.branch.address ?? payment.school.address,
          phone: payment.branch.phone ?? payment.school.phone,
        },
        branchName: payment.branch.name,
        student: {
          name: student.name,
          studentId: student.studentId,
          className: student.class?.name,
          sectionName: student.section?.name,
        },
        fees: payment.fees.map((f) => ({ type: f.type, month: f.month, year: f.year, amount: f.amount })),
        subtotal: payment.subtotal,
        discount: payment.discount,
        total: payment.amount,
        paymentMethod: METHOD_LABEL[payment.method] ?? payment.method,
        paidAt: formatDate(payment.paidAt),
      },
    }) as never
  );

  const download = req.nextUrl.searchParams.get("download") === "1";
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="receipt-${payment.receiptNumber}.pdf"`,
    },
  });
}
