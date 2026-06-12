"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

type Student = { id: string; name: string; photo: string | null; studentId: string };

type Status = "PRESENT" | "ABSENT" | "LEAVE";

export function AttendanceMarking({ students }: { students: Student[] }) {
  const [statuses, setStatuses] = useState<Record<string, Status>>(
    Object.fromEntries(students.map((s) => [s.id, "PRESENT"]))
  );
  const [loading, setLoading] = useState(false);

  function setStatus(id: string, status: Status) {
    setStatuses((prev) => ({ ...prev, [id]: status }));
  }

  function markAllPresent() {
    setStatuses(Object.fromEntries(students.map((s) => [s.id, "PRESENT"])));
  }

  async function submit() {
    setLoading(true);
    const res = await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        classId: "default",
        date: new Date().toISOString().split("T")[0],
        records: students.map((s) => ({
          studentId: s.id,
          status: statuses[s.id] ?? "PRESENT",
        })),
      }),
    });
    setLoading(false);
    if (res.ok) toast.success("Attendance saved!");
    else toast.error("Failed to save attendance");
  }

  const statusColors: Record<Status, string> = {
    PRESENT: "ring-green-500 bg-green-50",
    ABSENT: "ring-red-500 bg-red-50",
    LEAVE: "ring-blue-500 bg-blue-50",
  };

  return (
    <div>
      <div className="mb-6 flex gap-3">
        <Button variant="secondary" onClick={markAllPresent}>
          Mark All Present
        </Button>
        <Button onClick={submit} loading={loading}>
          Submit Attendance
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {students.map((student) => {
          const status = statuses[student.id] ?? "PRESENT";
          return (
            <Card
              key={student.id}
              className={cn("cursor-pointer ring-2 transition-all", statusColors[status])}
              onClick={() => {
                const next: Status[] = ["PRESENT", "ABSENT", "LEAVE"];
                const idx = next.indexOf(status);
                setStatus(student.id, next[(idx + 1) % next.length]);
              }}
            >
              <div className="flex flex-col items-center p-4 text-center">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={student.photo ?? undefined} />
                  <AvatarFallback name={student.name} />
                </Avatar>
                <p className="mt-3 font-medium">{student.name}</p>
                <p className="text-xs text-gray-500">{student.studentId}</p>
                <span className="mt-2 text-xs font-semibold uppercase">{status}</span>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
