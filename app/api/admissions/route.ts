import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { badRequest, checkRateLimit } from "@/lib/api-auth";
import { logger } from "@/lib/logger";

/** Public: the website's admission enquiry form. */
const enquirySchema = z.object({
  branchId: z.string().min(1, "Choose a campus"),
  studentName: z.string().trim().min(2, "Enter your child's name").max(100),
  fatherName: z.string().trim().max(100).optional(),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s-]{9,15}$/, "Enter a valid phone number"),
  classApplied: z.string().trim().max(40).optional(),
  message: z.string().trim().max(500).optional(),
  /** Honeypot: real visitors never fill this in. */
  website: z.string().max(0).optional(),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const limited = checkRateLimit(`admissions:${ip}`, "auth");
  if (limited) return limited;

  const parsed = enquirySchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? "Please check the form");
  const { branchId, message, website, ...data } = parsed.data;
  if (website) return NextResponse.json({ ok: true }); // silently drop bots

  const branch = await prisma.branch.findFirst({ where: { id: branchId, isActive: true }, select: { id: true, schoolId: true } });
  if (!branch) return badRequest("Choose a campus");

  await prisma.admissionEnquiry.create({
    data: {
      ...data,
      fatherName: data.fatherName || null,
      classApplied: data.classApplied || null,
      notes: message || null,
      source: "Website",
      schoolId: branch.schoolId,
      branchId: branch.id,
    },
  });
  logger.info("Website admission enquiry", { branchId });
  return NextResponse.json({ ok: true }, { status: 201 });
}
