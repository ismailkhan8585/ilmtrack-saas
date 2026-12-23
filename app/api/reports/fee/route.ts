import { NextResponse } from "next/server";
import { requireScope } from "@/lib/api-auth";
import { ADMIN_ROLES } from "@/lib/scope";
import { loadFeeReport } from "@/lib/reports";

export async function GET() {
  const ctx = await requireScope(ADMIN_ROLES);
  if ("error" in ctx) return ctx.error;
  return NextResponse.json(await loadFeeReport(ctx.scope));
}
