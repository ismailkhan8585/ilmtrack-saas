import { prisma } from "@/lib/prisma";

/**
 * Checks that a branch belongs to the school and that the chosen class and
 * section belong to that branch. Returns an error message, or null when valid.
 */
export async function validatePlacement(
  schoolId: string,
  branchId: string,
  classId?: string | null,
  sectionId?: string | null
): Promise<string | null> {
  const branch = await prisma.branch.findFirst({
    where: { id: branchId, schoolId },
    select: { isActive: true },
  });
  if (!branch) return "Unknown branch.";
  if (!branch.isActive) return "This branch is inactive and cannot take new students.";

  if (classId) {
    const cls = await prisma.class.findFirst({
      where: { id: classId, branchId },
      select: { id: true },
    });
    if (!cls) return "The selected class does not belong to this branch.";
  }

  if (sectionId) {
    if (!classId) return "Choose a class before choosing a section.";
    const section = await prisma.section.findFirst({
      where: { id: sectionId, classId },
      select: { id: true },
    });
    if (!section) return "The selected section does not belong to this class.";
  }

  return null;
}

/** Suggests the next admission number, e.g. STU-0042. */
export async function suggestAdmissionNumber(schoolId: string): Promise<string> {
  const count = await prisma.student.count({ where: { schoolId } });
  for (let n = count + 1; n < count + 500; n++) {
    const candidate = `STU-${String(n).padStart(4, "0")}`;
    const taken = await prisma.student.findFirst({
      where: { schoolId, studentId: candidate },
      select: { id: true },
    });
    if (!taken) return candidate;
  }
  return `STU-${Date.now().toString().slice(-6)}`;
}
