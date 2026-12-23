import { prisma } from "@/lib/prisma";

export async function createAuditLog(params: {
  userId: string;
  action: string;
  table: string;
  recordId?: string;
  oldValue?: unknown;
  newValue?: unknown;
  ip?: string;
  schoolId?: string | null;
  branchId?: string | null;
}) {
  await prisma.auditLog.create({
    data: {
      userId: params.userId,
      action: params.action,
      table: params.table,
      recordId: params.recordId,
      oldValue: params.oldValue as object | undefined,
      newValue: params.newValue as object | undefined,
      ip: params.ip,
      schoolId: params.schoolId ?? undefined,
      branchId: params.branchId ?? undefined,
    },
  });
}
