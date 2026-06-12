"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type ChildOption = {
  id: string;
  name: string;
  studentId: string;
  class?: { name: string } | null;
};

export function ChildSelector({
  children,
  value,
  onChange,
}: {
  children: ChildOption[];
  value: string;
  onChange: (id: string) => void;
}) {
  if (children.length <= 1) return null;

  return (
    <div className="mb-6">
      <label className="text-sm font-medium text-gray-700">Select Child</label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="mt-1.5 max-w-xs">
          <SelectValue placeholder="Choose child" />
        </SelectTrigger>
        <SelectContent>
          {children.map((c) => (
            <SelectItem key={c.id} value={c.id}>
              {c.name} ({c.class?.name ?? "—"})
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
