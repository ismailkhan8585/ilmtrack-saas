import { prisma } from "@/lib/prisma";
import { scopeWhere, type Scope } from "@/lib/scope";

/** Classes in scope, naturally sorted, labelled with the campus in all-branches mode. */
export async function listClassOptions(scope: Scope) {
  const classes = await prisma.class.findMany({
    where: scopeWhere(scope),
    select: { id: true, name: true, branchId: true, branch: { select: { name: true } } },
  });
  return classes
    .map((c) => ({
      id: c.id,
      name: c.name,
      branchId: c.branchId,
      label: scope.branchId ? c.name : `${c.name} · ${c.branch.name}`,
    }))
    .sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }));
}

export type ClassOption = Awaited<ReturnType<typeof listClassOptions>>[number];
