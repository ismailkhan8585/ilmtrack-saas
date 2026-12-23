import { NextRequest, NextResponse } from "next/server";
import { requireScope } from "@/lib/api-auth";
import { createAuditLog } from "@/lib/audit";
import { getModule } from "@/lib/records/modules";
import { canUse, canWrite, createRecord, listRecords, RecordError } from "@/lib/records/server";

type Params = { params: Promise<{ module: string }> };

async function context(params: Params["params"]) {
  const config = getModule((await params).module);
  if (!config) return { error: NextResponse.json({ error: "Unknown module" }, { status: 404 }) };
  const ctx = await requireScope();
  if ("error" in ctx) return { error: ctx.error };
  if (!canUse(config, ctx.scope)) return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  return { config, scope: ctx.scope };
}

function recordErrorResponse(e: unknown) {
  if (e instanceof RecordError) return NextResponse.json({ error: e.message }, { status: e.status });
  throw e;
}

export async function GET(req: NextRequest, { params }: Params) {
  const c = await context(params);
  if ("error" in c) return c.error;
  return NextResponse.json(await listRecords(c.config, c.scope, req.nextUrl.searchParams));
}

export async function POST(req: NextRequest, { params }: Params) {
  const c = await context(params);
  if ("error" in c) return c.error;
  if (!canWrite(c.config, c.scope)) return NextResponse.json({ error: "Only the owner can change this." }, { status: 403 });

  try {
    const row = await createRecord(c.config, c.scope, await req.json().catch(() => ({})));
    await createAuditLog({
      userId: c.scope.userId,
      action: "CREATE",
      table: c.config.model,
      recordId: row.id,
      newValue: row,
      schoolId: c.scope.schoolId,
      branchId: (row.branchId as string | null) ?? c.scope.branchId,
    });
    return NextResponse.json({ row }, { status: 201 });
  } catch (e) {
    return recordErrorResponse(e);
  }
}
