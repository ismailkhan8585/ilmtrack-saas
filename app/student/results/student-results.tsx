"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function StudentResults({ studentId }: { studentId: string }) {
  const [results, setResults] = useState<
    { exam: { id: string; name: string }; subject: { name: string }; marksObtained: number; totalMarks: number; grade: string | null }[]
  >([]);

  useEffect(() => {
    fetch(`/api/students/${studentId}`)
      .then((r) => r.json())
      .then((d) => setResults(d.student?.results ?? []));
  }, [studentId]);

  const exams = [...new Map(results.map((r) => [r.exam.id, r.exam])).values()];

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        {exams.map((exam) => (
          <Button
            key={exam.id}
            variant="secondary"
            size="sm"
            onClick={() =>
              window.open(`/api/results/report-card?studentId=${studentId}&examId=${exam.id}`, "_blank")
            }
          >
            <Download className="h-4 w-4" /> {exam.name}
          </Button>
        ))}
      </div>
      <Card>
        <CardContent className="pt-6">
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
                  <td className="font-semibold">{r.grade}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
