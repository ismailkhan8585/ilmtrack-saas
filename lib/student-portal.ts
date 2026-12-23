import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { toDateInputValue } from "@/lib/utils";

export const CHILD_COOKIE = "ilm_child";

export type PortalStudent = {
  id: string;
  name: string;
  studentId: string;
  photo: string | null;
  status: string;
  schoolId: string;
  branchId: string;
  classId: string | null;
  sectionId: string | null;
  class: { name: string } | null;
  section: { name: string } | null;
  branch: { name: string };
};

const studentSelect = {
  id: true,
  name: true,
  studentId: true,
  photo: true,
  status: true,
  schoolId: true,
  branchId: true,
  classId: true,
  sectionId: true,
  class: { select: { name: true } },
  section: { select: { name: true } },
  branch: { select: { name: true } },
} as const;

/** The signed-in student's own record. */
export async function getOwnStudent(userId: string): Promise<PortalStudent | null> {
  return prisma.student.findFirst({ where: { userId }, select: studentSelect });
}

/**
 * A parent's children plus the one being viewed: ?child=…, else the last one
 * picked (cookie), else the first. Never returns another family's child.
 */
export async function getParentView(parentId: string, schoolId: string, requested?: string) {
  const children = await prisma.student.findMany({
    where: { parentId, schoolId },
    select: studentSelect,
    orderBy: [{ status: "asc" }, { name: "asc" }],
  });
  const remembered = (await cookies()).get(CHILD_COOKIE)?.value;
  const selected =
    children.find((c) => c.id === requested) ?? children.find((c) => c.id === remembered) ?? children[0] ?? null;
  return { children, selected };
}

export async function loadAttendance(studentId: string, days = 90) {
  const from = new Date(toDateInputValue());
  from.setDate(from.getDate() - days);
  const records = await prisma.attendance.findMany({
    where: { studentId, date: { gte: from } },
    select: { date: true, status: true },
    orderBy: { date: "asc" },
  });
  const counts = { present: 0, late: 0, absent: 0, leave: 0 };
  for (const r of records) {
    if (r.status === "PRESENT") counts.present++;
    else if (r.status === "LATE") counts.late++;
    else if (r.status === "ABSENT") counts.absent++;
    else counts.leave++;
  }
  const rate = records.length ? Math.round(((counts.present + counts.late) / records.length) * 100) : null;
  return {
    records: records.map((r) => ({ date: r.date.toISOString().slice(0, 10), status: r.status })),
    counts,
    total: records.length,
    rate,
  };
}

export async function loadFees(studentId: string) {
  const fees = await prisma.fee.findMany({
    where: { studentId },
    select: {
      id: true,
      type: true,
      month: true,
      year: true,
      amount: true,
      discount: true,
      status: true,
      paidAt: true,
      payment: { select: { id: true, receiptNumber: true } },
    },
    orderBy: [{ year: "desc" }, { month: "desc" }, { type: "asc" }],
    take: 120,
  });
  const due = fees.filter((f) => f.status !== "PAID");
  const paid = fees.filter((f) => f.status === "PAID");
  return {
    fees,
    dueTotal: due.reduce((s, f) => s + f.amount, 0),
    dueCount: due.length,
    paidTotal: paid.reduce((s, f) => s + f.amount - f.discount, 0),
  };
}

export async function loadResults(studentId: string) {
  const results = await prisma.result.findMany({
    where: { studentId },
    select: {
      marksObtained: true,
      totalMarks: true,
      grade: true,
      exam: { select: { id: true, name: true, startDate: true } },
      subject: { select: { name: true } },
    },
  });
  const byExam = new Map<string, { id: string; name: string; startDate: Date; rows: { subject: string; obtained: number; total: number; grade: string | null }[] }>();
  for (const r of results) {
    const e = byExam.get(r.exam.id) ?? { ...r.exam, rows: [] };
    e.rows.push({ subject: r.subject.name, obtained: r.marksObtained, total: r.totalMarks, grade: r.grade });
    byExam.set(r.exam.id, e);
  }
  return [...byExam.values()]
    .sort((a, b) => b.startDate.getTime() - a.startDate.getTime())
    .map((e) => {
      const obtained = e.rows.reduce((s, r) => s + r.obtained, 0);
      const total = e.rows.reduce((s, r) => s + r.total, 0);
      return {
        id: e.id,
        name: e.name,
        date: e.startDate.toISOString(),
        rows: e.rows.sort((a, b) => a.subject.localeCompare(b.subject)),
        obtained,
        total,
        percentage: total ? Math.round((obtained / total) * 100) : 0,
      };
    });
}

export type ExamResult = Awaited<ReturnType<typeof loadResults>>[number];

export async function loadPortalNotices(opts: { schoolId: string; branchIds: string[]; role: "PARENT" | "STUDENT"; take?: number }) {
  const notices = await prisma.notice.findMany({
    where: {
      schoolId: opts.schoolId,
      AND: [
        { OR: [{ branchId: null }, { branchId: { in: opts.branchIds } }] },
        { OR: [{ targetRole: null }, { targetRole: opts.role }] },
      ],
    },
    include: { branch: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: opts.take ?? 3,
  });
  return notices.map((n) => ({ ...n, createdAt: n.createdAt.toISOString() }));
}

/** Homework for the student's class (whole class or their own section). */
export async function loadHomework(student: Pick<PortalStudent, "classId" | "sectionId">, days = 21) {
  if (!student.classId) return [];
  const since = new Date(toDateInputValue(new Date(Date.now() - days * 86_400_000)));
  return prisma.homework.findMany({
    where: {
      classId: student.classId,
      OR: [{ sectionId: null }, ...(student.sectionId ? [{ sectionId: student.sectionId }] : [])],
      assignedOn: { gte: since },
    },
    orderBy: [{ assignedOn: "desc" }, { createdAt: "desc" }],
    select: {
      id: true,
      title: true,
      details: true,
      assignedOn: true,
      dueDate: true,
      attachmentUrl: true,
      subject: { select: { name: true } },
      teacher: { select: { user: { select: { name: true } } } },
    },
  });
}

export type PortalHomework = Awaited<ReturnType<typeof loadHomework>>[number];

/** Calendar entries for these campuses (plus school-wide ones), from a month ago onwards. */
export async function loadEvents(schoolId: string, branchIds: string[]) {
  const since = new Date(toDateInputValue(new Date(Date.now() - 30 * 86_400_000)));
  return prisma.event.findMany({
    where: { schoolId, endDate: { gte: since }, OR: [{ branchId: null }, { branchId: { in: branchIds } }] },
    orderBy: { startDate: "asc" },
    take: 60,
    select: { id: true, title: true, description: true, type: true, startDate: true, endDate: true, branch: { select: { name: true } } },
  });
}

export type PortalEvent = Awaited<ReturnType<typeof loadEvents>>[number];
