import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { badRequest, checkRateLimit } from "@/lib/api-auth";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";

const leadSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  schoolName: z.string().trim().min(2, "Please enter your school's name").max(150),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s-]{9,15}$/, "Please enter a valid phone number"),
  email: z.string().trim().toLowerCase().email("Please enter a valid email").optional().or(z.literal("")),
  city: z.string().trim().max(60).optional(),
  campuses: z.coerce.number().int().min(1).max(200).optional().or(z.literal("")),
  students: z.coerce.number().int().min(1).max(100000).optional().or(z.literal("")),
  message: z.string().trim().max(1000).optional(),
  source: z.string().trim().max(120).optional(),
  /** Honeypot: humans never fill this in. */
  website: z.string().max(0).optional(),
});

/** Public: "Get this for your school" from the demo banner and login page. */
export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const limited = checkRateLimit(`leads:${ip}`, "auth");
  if (limited) return limited;

  const parsed = leadSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? "Please check the form");
  const { website, email, campuses, students, ...data } = parsed.data;
  if (website) return NextResponse.json({ ok: true });

  const lead = await prisma.lead.create({
    data: {
      ...data,
      email: email || null,
      campuses: typeof campuses === "number" ? campuses : null,
      students: typeof students === "number" ? students : null,
    },
  });
  logger.info("New lead", { id: lead.id, school: lead.schoolName });

  // Optional instant alert: any webhook that accepts JSON (Slack, Discord,
  // Zapier, Make, a Google Apps Script that appends to a Sheet…).
  const hook = process.env.LEAD_WEBHOOK_URL;
  if (hook) {
    const text = `New demo lead: ${lead.name} — ${lead.schoolName}${lead.city ? `, ${lead.city}` : ""} — ${lead.phone}${lead.email ? ` — ${lead.email}` : ""}${lead.message ? `\n"${lead.message}"` : ""}`;
    await fetch(hook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, content: text, lead }),
      signal: AbortSignal.timeout(5000),
    }).catch((e) => logger.warn("Lead webhook failed", { error: String(e) }));
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}

function authorised(req: NextRequest) {
  const expected = process.env.LEADS_PASSWORD;
  if (!expected) return false;
  const header = req.headers.get("authorization") ?? "";
  if (!header.startsWith("Basic ")) return false;
  const password = Buffer.from(header.slice(6), "base64").toString().split(":").slice(1).join(":");
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

const csvCell = (v: unknown) => {
  const s = v === null || v === undefined ? "" : v instanceof Date ? v.toISOString() : String(v);
  // Quote everything and neutralise spreadsheet formulas.
  return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};

/** Download every lead as CSV. Protected by HTTP Basic auth (any username, LEADS_PASSWORD). */
export async function GET(req: NextRequest) {
  if (!authorised(req)) {
    return new NextResponse("Authentication required", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="Leads", charset="UTF-8"' },
    });
  }
  const leads = await prisma.lead.findMany({ orderBy: { createdAt: "desc" } });
  const cols = ["createdAt", "name", "schoolName", "phone", "email", "city", "campuses", "students", "message", "source"] as const;
  const csv = [cols.join(","), ...leads.map((l) => cols.map((c) => csvCell(l[c])).join(","))].join("\r\n");
  return new NextResponse("\uFEFF" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
