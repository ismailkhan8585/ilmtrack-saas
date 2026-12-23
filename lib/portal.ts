import { prisma } from "@/lib/prisma";

/**
 * The signed-in teacher's profile, the sections they lead (class teacher) and
 * every class they teach according to the timetable.
 */
export async function getTeacherProfile(userId: string) {
  const teacher = await prisma.teacher.findFirst({
    where: { userId },
    include: {
      user: true,
      school: true,
      branch: { select: { name: true } },
      sections: { include: { class: true, _count: { select: { students: true } } } },
      timetables: { select: { classId: true } },
    },
  });
  if (!teacher) return null;

  const classIds = [...new Set([...teacher.sections.map((s) => s.classId), ...teacher.timetables.map((t) => t.classId)])];
  return { ...teacher, sectionIds: teacher.sections.map((s) => s.id), classIds };
}

export type TeacherProfile = NonNullable<Awaited<ReturnType<typeof getTeacherProfile>>>;
