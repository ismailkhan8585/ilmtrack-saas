"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

const tabs = ["Overview", "Fees", "Attendance", "Results"] as const;

type Fee = { id: string; type: string; month: number; year: number; amount: number; status: string; paidAt: Date | null };
type Attendance = { date: Date; status: string };
type Result = { marksObtained: number; totalMarks: number; grade: string | null; exam: { name: string }; subject: { name: string } };
type Exam = { id: string; name: string };

export function StudentProfileTabs({
  studentId,
  fees,
  attendances,
  results,
  exams,
}: {
  studentId: string;
  fees: Fee[];
  attendances: Attendance[];
  results: Result[];
  exams: Exam[];
}) {
  const [active, setActive] = useState<(typeof tabs)[number]>("Overview");

  function downloadReportCard(examId: string) {
    window.open(`/api/results/report-card?studentId=${studentId}&examId=${examId}`, "_blank");
  }

  const presentCount = attendances.filter((a) => a.status === "PRESENT").length;
  const attendanceRate =
    attendances.length > 0 ? Math.round((presentCount / attendances.length) * 100) : 0;

  return (
    <div className="mt-8">
      <div className="flex gap-2 border-b">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActive(tab)}
            className={cn(
              "px-4 py-2 text-sm font-medium transition-colors",
              active === tab
                ? "border-b-2 border-brand-500 text-brand-500"
                : "text-gray-600 hover:text-gray-800"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      <Card className="mt-4">
        <CardContent className="pt-6">
          {active === "Overview" && (
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-green-50 p-4">
                <p className="text-sm text-gray-700">Attendance Rate</p>
                <p className="text-2xl font-bold text-green-700">{attendanceRate}%</p>
              </div>
              <div className="rounded-xl bg-brand-50 p-4">
                <p className="text-sm text-gray-700">Unpaid Fees</p>
                <p className="text-2xl font-bold text-brand-700">
                  {fees.filter((f) => f.status === "UNPAID").length}
                </p>
              </div>
              <div className="rounded-xl bg-gold-500/10 p-4">
                <p className="text-sm text-gray-700">Exam Results</p>
                <p className="text-2xl font-bold text-amber-800">{results.length}</p>
              </div>
            </div>
          )}

          {active === "Fees" && (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left font-semibold text-gray-700">
                  <th className="pb-2">Type</th>
                  <th className="pb-2">Period</th>
                  <th className="pb-2">Amount</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {fees.map((f) => (
                  <tr key={f.id} className="border-b">
                    <td className="py-2">{f.type}</td>
                    <td>{f.month}/{f.year}</td>
                    <td>{formatCurrency(f.amount)}</td>
                    <td>
                      <Badge variant={f.status === "PAID" ? "paid" : "unpaid"}>{f.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {active === "Attendance" && (
            <div className="flex flex-wrap gap-2">
              {attendances.map((a, i) => (
                <span
                  key={i}
                  className={cn(
                    "rounded-full px-2 py-1 text-xs font-medium",
                    a.status === "PRESENT" && "bg-green-100 text-green-700",
                    a.status === "ABSENT" && "bg-red-100 text-red-700",
                    a.status === "LEAVE" && "bg-blue-100 text-blue-700"
                  )}
                  title={formatDate(a.date)}
                >
                  {formatDate(a.date).slice(0, 6)}: {a.status[0]}
                </span>
              ))}
            </div>
          )}

          {active === "Results" && (
            <div className="space-y-4">
              {exams.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {exams.map((exam) => (
                    <Button
                      key={exam.id}
                      variant="secondary"
                      size="sm"
                      onClick={() => downloadReportCard(exam.id)}
                    >
                      <Download className="h-4 w-4" /> {exam.name} PDF
                    </Button>
                  ))}
                </div>
              )}
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left font-semibold text-gray-700">
                    <th className="pb-2">Exam</th>
                    <th className="pb-2">Subject</th>
                    <th className="pb-2">Marks</th>
                    <th className="pb-2">Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r, i) => (
                    <tr key={i} className="border-b">
                      <td className="py-2">{r.exam.name}</td>
                      <td>{r.subject.name}</td>
                      <td>{r.marksObtained}/{r.totalMarks}</td>
                      <td>{r.grade}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
