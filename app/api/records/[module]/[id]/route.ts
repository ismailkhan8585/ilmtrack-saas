import { NextRequest, NextResponse } from "next/server";
import { requireScope } from "@/lib/api-auth";
import { createAuditLog } from "@/lib/audit";
import { getModule } from "@/lib/records/modules";
import { canWrite, deleteRecord, RecordError, runAction, updateRecord } from "@/lib/records/server";

type Params = { params: Promise<{ module: string; id: string }> };

async function context(params: Params["params"]) {
  const { module, id } = await params;
  const config = getModule(module);
  if (!config) return { error: NextResponse.json({ error: "Unknown module" }, { status: 404 }) };
  const ctx = await requireScope();
  if ("error" in ctx) return { error: ctx.error };
  if (!canWrite(config, ctx.scope)) return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  return { config, scope: ctx.scope, id };
}

function fail(e: unknown) {
  if (e instanceof RecordError) return NextResponse.json({ error: e.message }, { status: e.status });
  throw e;
}

function audit(c: Exclude<Awaited<ReturnType<typeof context>>, { error: unknown }>, action: string, value: unknown) {
  return createAuditLog({
    userId: c.scope.userId,
    action,
    table: c.config.model,
    recordId: c.id,
    newValue: value,
    schoolId: c.scope.schoolId,
    branchId: c.scope.branchId,
  });
}

/** Edit a record. */
export async function PATCH(req: NextRequest, { params }: Params) {
  const c = await context(params);
  if ("error" in c) return c.error;
  try {
    const row = await updateRecord(c.config, c.scope, c.id, await req.json().catch(() => ({})));
    await audit(c, "UPDATE", row);
    return NextResponse.json({ row });
  } catch (e) {
    return fail(e);
  }
}

/** Run a row action, e.g. { "action": "approve" }. */
export async function POST(req: NextRequest, { params }: Params) {
  const c = await context(params);
  if ("error" in c) return c.error;
  const { action } = (await req.json().catch(() => ({}))) as { action?: string };
  try {
    const row = await runAction(c.config, c.scope, c.id, String(action ?? ""));
    await audit(c, `ACTION_${String(action).toUpperCase()}`, row);
    return NextResponse.json({ row });
  } catch (e) {
    return fail(e);
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const c = await context(params);
  if ("error" in c) return c.error;
  try {
    const existing = await deleteRecord(c.config, c.scope, c.id);
    await createAuditLog({
      userId: c.scope.userId,
      action: "DELETE",
      table: c.config.model,
      recordId: c.id,
      oldValue: existing,
      schoolId: c.scope.schoolId,
      branchId: c.scope.branchId,
    });
    return NextResponse.json({ success: true });
  } catch (e) {
    return fail(e);
  }
}
