import { redirect } from "next/navigation";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { auth } from "@/lib/auth";
import { getStudentByUserId } from "@/lib/portal";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function StudentDashboardPage() {
  const session = await auth();
  const student = session ? await getStudentByUserId(session.user.id) : null;

  if (!student) {
    return (
      <PageWrapper>
        <PageHeader title="Student Dashboard" />
        <p className="text-gray-500">No student profile linked. Contact your school admin.</p>
      </PageWrapper>
    );
  }

  const [unpaidCount, recentResults] = await Promise.all([
    prisma.fee.count({ where: { studentId: student.id, status: "UNPAID" } }),
    prisma.result.count({ where: { studentId: student.id } }),
  ]);

  return (
    <PageWrapper>
      <PageHeader
        title={`Welcome, ${student.name}`}
        description={`${student.studentId} · ${student.class?.name ?? ""}`}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader><CardTitle className="text-sm">Class</CardTitle></CardHeader>
          <CardContent>
            <p className="text-xl font-bold">{student.class?.name ?? "—"}</p>
            <p className="text-sm text-gray-500">{student.section?.name}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">Unpaid Fees</CardTitle></CardHeader>
          <CardContent>
            <p className="text-xl font-bold text-red-600">{unpaidCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">Status</CardTitle></CardHeader>
          <CardContent>
            <Badge variant="present">{student.status}</Badge>
            <p className="mt-2 text-sm text-gray-500">{recentResults} exam records</p>
          </CardContent>
        </Card>
      </div>
    </PageWrapper>
  );
}
