import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { BranchRequired } from "@/components/shared/branch-required";
import { TimetableManager } from "./timetable-manager";
import { prisma } from "@/lib/prisma";
import { requireAdminScope } from "@/lib/server-data";

export default async function TimetablePage() {
  const { scope } = await requireAdminScope();

  if (!scope.branchId) {
    return (
      <PageWrapper>
        <PageHeader title="Timetable" description="Timetables are built per campus." />
        <BranchRequired action="build timetables" />
      </PageWrapper>
    );
  }

  const branchId = scope.branchId;
  const [classes, subjects, teachers] = await Promise.all([
    prisma.class.findMany({ where: { branchId }, select: { id: true, name: true } }),
    prisma.subject.findMany({ where: { branchId }, select: { id: true, name: true, classId: true }, orderBy: { name: "asc" } }),
    prisma.teacher.findMany({
      where: { branchId },
      select: { id: true, user: { select: { name: true } } },
      orderBy: { user: { name: "asc" } },
    }),
  ]);
  classes.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

  return (
    <PageWrapper>
      <PageHeader title="Timetable" description="Build each class's weekly schedule. Teacher clashes and double-booked periods are blocked automatically." />
      <TimetableManager classes={classes} subjects={subjects} teachers={teachers} />
    </PageWrapper>
  );
}
