"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Pencil, Trash2, Eye } from "lucide-react";
import { toast } from "sonner";
import { DataTable } from "@/components/shared/data-table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { EmptyStudents } from "@/components/empty-states/empty-students";

export type StudentRow = {
  id: string;
  studentId: string;
  name: string;
  fatherName: string | null;
  photo: string | null;
  status: string;
  class: { name: string } | null;
  section: { name: string } | null;
};

export function StudentsTable({ students: initial }: { students: StudentRow[] }) {
  const [students, setStudents] = useState(initial);

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Delete ${name}?`)) return;
    const res = await fetch(`/api/students/${id}`, { method: "DELETE" });
    if (res.ok) {
      setStudents((s) => s.filter((x) => x.id !== id));
      toast.success("Student deleted");
    } else {
      toast.error("Failed to delete");
    }
  }

  const columns = useMemo<ColumnDef<StudentRow>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Student",
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={row.original.photo ?? undefined} />
              <AvatarFallback name={row.original.name} />
            </Avatar>
            <div>
              <p className="font-medium">{row.original.name}</p>
              <p className="text-xs text-gray-600">{row.original.fatherName}</p>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "studentId",
        header: "ID",
        cell: ({ row }) => (
          <span className="font-mono text-xs">{row.original.studentId}</span>
        ),
      },
      {
        id: "class",
        header: "Class",
        accessorFn: (r) =>
          `${r.class?.name ?? ""}${r.section?.name ? ` - ${r.section.name}` : ""}`,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge variant={row.original.status === "ACTIVE" ? "present" : "default"}>
            {row.original.status}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex justify-end gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            <Button variant="ghost" size="icon" asChild>
              <Link href={`/school-admin/students/${row.original.id}`}>
                <Eye className="h-4 w-4 text-brand-500" />
              </Link>
            </Button>
            <Button variant="ghost" size="icon" asChild>
              <Link href={`/school-admin/students/${row.original.id}/edit`}>
                <Pencil className="h-4 w-4 text-blue-600" />
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleDelete(row.original.id, row.original.name)}
            >
              <Trash2 className="h-4 w-4 text-red-500" />
            </Button>
          </div>
        ),
      },
    ],
    []
  );

  if (students.length === 0) {
    return <EmptyStudents />;
  }

  return <DataTable columns={columns} data={students} />;
}
