import { prisma } from "@/lib/prisma";

/**
 * Active students and their classes for a register (attendance/results).
 * Either a whole branch, or only the given sections (a teacher's own).
 */
export async function loadRoster(opts: { branchId: string; sectionIds?: string[] }) {
  const sectionFilter = opts.sectionIds ? { id: { in: opts.sectionIds } } : undefined;

  const [classes, students] = await Promise.all([
    prisma.class.findMany({
      where: {
        branchId: opts.branchId,
        ...(opts.sectionIds ? { sections: { some: { id: { in: opts.sectionIds } } } } : {}),
      },
      select: {
        id: true,
        name: true,
        sections: { where: sectionFilter, select: { id: true, name: true }, orderBy: { name: "asc" } },
      },
      orderBy: { name: "asc" },
    }),
    prisma.student.findMany({
      where: {
        branchId: opts.branchId,
        status: "ACTIVE",
        ...(opts.sectionIds ? { sectionId: { in: opts.sectionIds } } : {}),
      },
      select: { id: true, name: true, photo: true, studentId: true, classId: true, sectionId: true },
      orderBy: { name: "asc" },
    }),
  ]);

  classes.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  return { classes, students };
}
