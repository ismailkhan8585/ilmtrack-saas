import { prisma } from "@/lib/prisma";
import { getTeacherProfile } from "@/lib/portal";
import { scopeWhere, type Scope } from "@/lib/scope";
import { listBranches } from "@/lib/server-data";
import type { ModuleConfig, RelationSource } from "./types";

export type RelationOption = { value: string; label: string; hint?: string };
export type RelationOptions = Partial<Record<RelationSource | "campus", RelationOption[]>>;

const byLabel = (a: RelationOption, b: RelationOption) => a.label.localeCompare(b.label, undefined, { numeric: true });

/**
 * Dropdown choices for every relation a module uses. Students are searched
 * on demand instead (there can be thousands).
 */
export async function loadRelationOptions(config: ModuleConfig, scope: Scope): Promise<RelationOptions> {
  const where = scopeWhere(scope);
  const campus = (name: { name: string }) => (scope.branchId ? undefined : name.name);
  const sources = new Set(config.fields.map((f) => (f.type === "campus" ? "campus" : f.source)).filter(Boolean));
  const out: RelationOptions = {};

  const teacherClassIds =
    scope.role === "TEACHER" ? ((await getTeacherProfile(scope.userId))?.classIds ?? []) : null;

  await Promise.all(
    [...sources].map(async (source) => {
      switch (source) {
        case "class": {
          const rows = await prisma.class.findMany({
            where: { ...where, ...(teacherClassIds ? { id: { in: teacherClassIds } } : {}) },
            select: { id: true, name: true, branch: { select: { name: true } } },
          });
          out.class = rows.map((r) => ({ value: r.id, label: r.name, hint: campus(r.branch) })).sort(byLabel);
          break;
        }
        case "subject": {
          const rows = await prisma.subject.findMany({
            where,
            select: { id: true, name: true, class: { select: { name: true } }, branch: { select: { name: true } } },
          });
          out.subject = rows
            .map((r) => ({ value: r.id, label: r.class ? `${r.name} (${r.class.name})` : r.name, hint: campus(r.branch) }))
            .sort(byLabel);
          break;
        }
        case "staff": {
          const rows = await prisma.staff.findMany({
            where: { ...where, status: { not: "RESIGNED" } },
            select: { id: true, name: true, designation: true, branch: { select: { name: true } } },
            orderBy: { name: "asc" },
          });
          out.staff = rows.map((r) => ({ value: r.id, label: `${r.name} · ${r.designation}`, hint: campus(r.branch) }));
          break;
        }
        case "book": {
          const rows = await prisma.book.findMany({
            where,
            select: { id: true, title: true, available: true, branch: { select: { name: true } } },
            orderBy: { title: "asc" },
            take: 1000,
          });
          out.book = rows.map((r) => ({
            value: r.id,
            label: `${r.title} (${r.available} on shelf)`,
            hint: campus(r.branch),
          }));
          break;
        }
        case "vehicle": {
          const rows = await prisma.vehicle.findMany({
            where,
            select: { id: true, registrationNo: true, driverName: true, branch: { select: { name: true } } },
            orderBy: { registrationNo: "asc" },
          });
          out.vehicle = rows.map((r) => ({
            value: r.id,
            label: r.driverName ? `${r.registrationNo} · ${r.driverName}` : r.registrationNo,
            hint: campus(r.branch),
          }));
          break;
        }
        case "route": {
          const rows = await prisma.transportRoute.findMany({
            where,
            select: { id: true, name: true, branch: { select: { name: true } } },
            orderBy: { name: "asc" },
          });
          out.route = rows.map((r) => ({ value: r.id, label: r.name, hint: campus(r.branch) }));
          break;
        }
        case "campus": {
          const rows = await listBranches(scope.schoolId);
          out.campus = rows.filter((b) => b.isActive).map((b) => ({ value: b.id, label: b.name }));
          break;
        }
      }
    })
  );
  return out;
}
