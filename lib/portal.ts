import { prisma } from "@/lib/prisma";

export async function getParentChildren(parentUserId: string, schoolId: string) {
  return prisma.student.findMany({
    where: { parentId: parentUserId, schoolId, status: "ACTIVE" },
    include: { class: true, section: true },
    orderBy: { name: "asc" },
  });
}

export async function getStudentByUserId(userId: string) {
  return prisma.student.findFirst({
    where: { userId },
    include: { class: true, section: true, school: true },
  });
}

export async function getTeacherProfile(userId: string) {
  return prisma.teacher.findFirst({
    where: { userId },
    include: { user: true, school: true, sections: { include: { class: true } } },
  });
}
