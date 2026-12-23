import { prisma } from "@/lib/prisma";

/**
 * Everything the marks-entry sheet needs, scoped to a branch (or the whole
 * school for the owner) and optionally to a teacher's own classes.
 */
export async function loadResultSetup(opts: {
  schoolId: string;
  branchId: string | null;
  /** Limit to these classes (a teacher's own). */
  classIds?: string[];
  showBranch?: boolean;
}) {
  const base = { schoolId: opts.schoolId, ...(opts.branchId ? { branchId: opts.branchId } : {}) };
  const classFilter = opts.classIds ? { id: { in: opts.classIds } } : {};

  const classes = await prisma.class.findMany({
    where: { ...base, ...classFilter },
    select: { id: true, name: true, branchId: true, branch: { select: { name: true } } },
  });
  const classIds = classes.map((c) => c.id);
  const branchIds = [...new Set(classes.map((c) => c.branchId))];

  const [exams, subjects, students] = await Promise.all([
    prisma.exam.findMany({
      where: { classId: { in: classIds } },
      select: { id: true, name: true, classId: true, startDate: true },
      orderBy: { startDate: "desc" },
    }),
    prisma.subject.findMany({
      where: { branchId: { in: branchIds }, OR: [{ classId: { in: classIds } }, { classId: null }] },
      select: { id: true, name: true, classId: true, branchId: true },
      orderBy: { name: "asc" },
    }),
    prisma.student.findMany({
      where: {
        classId: { in: classIds },
        status: "ACTIVE",
      },
      select: { id: true, name: true, studentId: true, classId: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return {
    classes: classes
      .map((c) => ({ id: c.id, branchId: c.branchId, label: opts.showBranch ? `${c.name} · ${c.branch.name}` : c.name }))
      .sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true })),
    exams: exams.map((e) => ({ id: e.id, name: e.name, classId: e.classId })),
    subjects,
    students,
  };
}

export type ResultSetup = Awaited<ReturnType<typeof loadResultSetup>>;
