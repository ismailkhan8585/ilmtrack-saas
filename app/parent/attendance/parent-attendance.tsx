"use client";

import { useEffect, useState } from "react";
import { ChildSelector, type ChildOption } from "@/components/shared/child-selector";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function ParentAttendance({ childList }: { childList: ChildOption[] }) {
  const [childId, setChildId] = useState(childList[0]?.id ?? "");
  const [records, setRecords] = useState<{ date: string; status: string }[]>([]);

  useEffect(() => {
    if (!childId) return;
    fetch(`/api/students/${childId}/attendance`)
      .then((r) => r.json())
      .then((d) => setRecords(d.attendances ?? []));
  }, [childId]);

  return (
    <div>
      <ChildSelector children={childList} value={childId} onChange={setChildId} />
      <Card>
        <CardContent className="py-6">
          <p className="mb-4 text-sm text-gray-500">Recent attendance (last 30 days)</p>
          <div className="flex flex-wrap gap-2">
            {records.length === 0 ? (
              <p className="text-gray-400">Loading attendance from school records...</p>
            ) : (
              records.map((r, i) => (
                <span
                  key={i}
                  className={cn(
                    "rounded-full px-2 py-1 text-xs font-medium",
                    r.status === "PRESENT" && "bg-green-100 text-green-700",
                    r.status === "ABSENT" && "bg-red-100 text-red-700"
                  )}
                >
                  {formatDate(r.date)}: {r.status}
                </span>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
