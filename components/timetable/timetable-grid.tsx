"use client";

import { cn } from "@/lib/utils";

export type TimetableSlot = {
  id: string;
  day: number;
  period: number;
  startTime: string;
  endTime: string;
  subject: { name: string };
  teacher?: { user: { name: string } } | null;
  class?: { name: string };
};

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function TimetableGrid({
  slots,
  days = [0, 1, 2, 3, 4],
  onDelete,
}: {
  slots: TimetableSlot[];
  days?: number[];
  onDelete?: (id: string) => void;
}) {
  const periods = [...new Set(slots.map((s) => s.period))].sort((a, b) => a - b);
  if (periods.length === 0) {
    return (
      <p className="py-12 text-center text-gray-600">No timetable slots configured yet.</p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[600px] border-collapse text-sm">
        <thead>
          <tr>
            <th className="border bg-gray-50 p-2 text-left">Period</th>
            {days.map((d) => (
              <th key={d} className="border bg-gray-50 p-2 text-center">
                {DAY_LABELS[d]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {periods.map((period) => (
            <tr key={period}>
              <td className="border bg-gray-100 p-2 font-medium text-gray-800">P{period}</td>
              {days.map((day) => {
                const slot = slots.find((s) => s.day === day && s.period === period);
                return (
                  <td key={day} className="border p-1 align-top">
                    {slot ? (
                      <div
                        className={cn(
                          "rounded-lg bg-brand-50 p-2 text-xs",
                          onDelete && "group relative"
                        )}
                      >
                        <p className="font-semibold text-brand-700">{slot.subject.name}</p>
                        <p className="text-gray-700">{slot.startTime}–{slot.endTime}</p>
                        {slot.teacher?.user.name && (
                          <p className="mt-1 text-gray-700">{slot.teacher.user.name}</p>
                        )}
                        {onDelete && (
                          <button
                            type="button"
                            onClick={() => onDelete(slot.id)}
                            className="mt-1 text-red-500 opacity-0 group-hover:opacity-100"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    ) : (
                      <span className="block p-2 text-center text-gray-500">—</span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
