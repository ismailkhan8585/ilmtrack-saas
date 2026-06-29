"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { ChildSelector, type ChildOption } from "@/components/shared/child-selector";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function ParentResults({ childList }: { childList: ChildOption[] }) {
  const [childId, setChildId] = useState(childList[0]?.id ?? "");
  const [results, setResults] = useState<
    { exam: { id: string; name: string }; subject: { name: string }; marksObtained: number; totalMarks: number; grade: string | null }[]
  >([]);

  useEffect(() => {
    if (!childId) return;
    fetch(`/api/students/${childId}`)
      .then((r) => r.json())
      .then((d) => {
        const student = d.student;
        if (student?.results) setResults(student.results);
      });
  }, [childId]);

  const exams = [...new Map(results.map((r) => [r.exam.id, r.exam])).values()];

  return (
    <div>
      <ChildSelector options={childList} value={childId} onChange={setChildId} />
      {exams.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {exams.map((exam) => (
            <Button
              key={exam.id}
              variant="secondary"
              size="sm"
              onClick={() =>
                window.open(`/api/results/report-card?studentId=${childId}&examId=${exam.id}`, "_blank")
              }
            >
              <Download className="h-4 w-4" /> {exam.name} PDF
            </Button>
          ))}
        </div>
      )}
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
