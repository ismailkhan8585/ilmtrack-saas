import { NextRequest, NextResponse } from "next/server";
import { requireScope } from "@/lib/api-auth";
import { ADMIN_ROLES } from "@/lib/scope";
import { loadAttendanceReport } from "@/lib/reports";

export async function GET(req: NextRequest) {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;
  const days = parseInt(req.nextUrl.searchParams.get("days") ?? "30", 10);
  return NextResponse.json(await loadAttendanceReport(ctx.scope, days));
}
