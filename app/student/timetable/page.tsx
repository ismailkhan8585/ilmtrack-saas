import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { StudentFrame } from "@/components/portal/student-frame";
import { TimetableGrid } from "@/components/timetable/timetable-grid";
import { prisma } from "@/lib/prisma";

export default function StudentTimetablePage() {
  return (
    <StudentFrame
      hero={false}
      render={async (s) => {
        const slots = s.classId
          ? await prisma.timetable.findMany({
              where: { classId: s.classId },
              include: {
                subject: { select: { name: true } },
                teacher: { include: { user: { select: { name: true } } } },
              },
              orderBy: [{ day: "asc" }, { period: "asc" }],
            })
          : [];
        return (
          <>
            <PageHeader title="My timetable" description={s.class ? `${s.class.name}${s.section ? ` · Section ${s.section.name}` : ""} — today is highlighted.` : "You're not placed in a class yet."} />
            <Card className="p-4">
              <TimetableGrid slots={slots} />
            </Card>
          </>
        );
      }}
    />
  );
}
