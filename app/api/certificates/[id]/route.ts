import { NextRequest, NextResponse } from "next/server";
import React from "react";
import { prisma } from "@/lib/prisma";
import { notFound, requireScope } from "@/lib/api-auth";
import { renderPdfToBuffer } from "@/lib/pdf";
import { ADMIN_ROLES, scopeWhere } from "@/lib/scope";
import { formatDate } from "@/lib/utils";
import { CertificatePdf } from "@/components/certificates/certificate-pdf";

export const runtime = "nodejs";

type Params = { params: Promise<{ id: string }> };

/** Printable certificate, always rebuilt from the stored record. */
export async function GET(_req: NextRequest, { params }: Params) {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;
  const { id } = await params;

  const cert = await prisma.certificate.findFirst({
    where: { id, ...scopeWhere(ctx.scope) },
    include: {
      school: true,
      branch: true,
      student: { include: { class: true, section: true } },
    },
  });
  if (!cert) return notFound("Certificate not found");

  const st = cert.student;
  const buffer = await renderPdfToBuffer(
    React.createElement(CertificatePdf, {
      data: {
        type: cert.type,
        serialNumber: cert.serialNumber,
        issuedAt: formatDate(cert.issuedAt),
        remarks: cert.remarks,
        school: {
          name: cert.school.name,
          logo: cert.school.logo,
          address: cert.branch.address ?? cert.school.address,
          phone: cert.branch.phone ?? cert.school.phone,
        },
        branchName: cert.branch.name,
        principalName: cert.branch.principalName,
        student: {
          name: st.name,
          fatherName: st.fatherName,
          studentId: st.studentId,
          dob: st.dob ? formatDate(st.dob) : null,
          className: st.class ? `${st.class.name}${st.section ? `-${st.section.name}` : ""}` : null,
          admissionDate: formatDate(st.admissionDate),
          leftAt: st.leftAt ? formatDate(st.leftAt) : null,
          leavingReason: st.leavingReason,
          status: st.status,
        },
      },
    }) as never
  );

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${cert.serialNumber}.pdf"`,
    },
  });
}
