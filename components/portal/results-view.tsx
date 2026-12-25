import { Award, Download } from "lucide-react";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { Meter } from "@/components/charts/meter";
import type { ExamResult } from "@/lib/student-portal";
import { calculateGrade, formatDate } from "@/lib/utils";

export function ResultsView({ studentId, exams }: { studentId: string; exams: ExamResult[] }) {
  if (exams.length === 0) {
    return (
      <Card>
        <EmptyState icon={Award} title="No results yet" description="Exam results appear here as soon as teachers publish marks." />
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      {exams.map((exam) => (
        <Card key={exam.id} className="overflow-hidden p-0">
          <div className="flex flex-wrap items-center gap-4 border-b border-slate-100 p-4 sm:flex-nowrap sm:p-6 dark:border-slate-800">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-300 to-gold-500 font-display text-xl font-bold text-brand-900">
              {calculateGrade(exam.percentage)}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-lg font-semibold">{exam.name}</h3>
              <p className="text-sm text-slate-500">
                {formatDate(exam.date)} · <span className="tabular">{exam.obtained}/{exam.total}</span> marks
              </p>
              <Meter value={exam.percentage} label={`${exam.name} percentage`} className="mt-2 max-w-sm" />
            </div>
            <a
              href={`/api/results/report-card?studentId=${studentId}&examId=${exam.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-brand-200 max-sm:w-full bg-white px-4 text-sm font-semibold text-brand-700 transition hover:bg-brand-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <Download className="h-4 w-4" /> Report card
            </a>
          </div>
          <table className="w-full text-sm">
            <thead className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 sm:px-6">Subject</th>
                <th className="px-4 py-3 sm:px-6 text-right">Marks</th>
                <th className="px-4 py-3 sm:px-6 text-right">%</th>
                <th className="px-4 py-3 sm:px-6 text-right">Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {exam.rows.map((r) => (
                <tr key={r.subject}>
                  <td className="px-4 py-2.5 sm:px-6 font-medium">{r.subject}</td>
                  <td className="tabular px-4 py-2.5 sm:px-6 text-right">
                    {r.obtained}/{r.total}
                  </td>
                  <td className="tabular px-4 py-2.5 sm:px-6 text-right text-slate-500">{r.total ? Math.round((r.obtained / r.total) * 100) : 0}%</td>
                  <td className="px-4 py-2.5 sm:px-6 text-right font-display font-bold text-brand-600 dark:text-brand-200">{r.grade ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ))}
    </div>
  );
}
