import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, getSchoolIdFromSession } from "@/lib/api-auth";
import { renderPdfToBuffer } from "@/lib/pdf";
import { ReceiptPdf } from "@/components/fees/receipt-pdf";
import { formatDate } from "@/lib/utils";
import React from "react";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const { session, error } = await requireAuth([
    UserRole.SCHOOL_ADMIN,
    UserRole.PARENT,
  ]);
  if (error) return error;

  const schoolId = getSchoolIdFromSession(session!);
  if (!schoolId) {
    return NextResponse.json({ error: "No school assigned" }, { status: 400 });
  }

  const body = await req.json();
  const { studentId, feeIds, receiptNumber, discount = 0, paymentMethod = "CASH" } = body;

  if (!studentId || !feeIds?.length) {
    return NextResponse.json({ error: "Missing studentId or feeIds" }, { status: 400 });
  }

  const [school, student, fees] = await Promise.all([
    prisma.school.findUnique({ where: { id: schoolId } }),
    prisma.student.findFirst({
      where: { id: studentId, schoolId },
      include: { class: true, section: true },
    }),
    prisma.fee.findMany({
      where: { id: { in: feeIds }, studentId, schoolId },
    }),
  ]);

  if (!school || !student || fees.length === 0) {
    return NextResponse.json({ error: "Data not found" }, { status: 404 });
  }

  const subtotal = fees.reduce((s, f) => s + f.amount, 0);
  const total = subtotal - discount;
  const receiptNo = receiptNumber ?? `RCP-${Date.now()}`;
  const paidAt = fees[0]?.paidAt ?? new Date();

  const pdfData = {
    receiptNumber: receiptNo,
    school: {
      name: school.name,
      logo: school.logo,
      address: school.address,
      phone: school.phone,
    },
    student: {
      name: student.name,
      studentId: student.studentId,
      className: student.class?.name,
      sectionName: student.section?.name,
    },
    fees: fees.map((f) => ({
      type: f.type,
      month: f.month,
      year: f.year,
      amount: f.amount,
    })),
    subtotal,
    discount,
    total,
    paymentMethod,
    paidAt: formatDate(paidAt),
  };

  const buffer = await renderPdfToBuffer(
    // ReceiptPdf returns a Document; react-pdf types are strict on createElement
    React.createElement(ReceiptPdf, { data: pdfData }) as never
  );

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="receipt-${receiptNo}.pdf"`,
    },
  });
}
