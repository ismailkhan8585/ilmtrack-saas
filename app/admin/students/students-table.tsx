"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Search, Trash2, UserPlus, Users } from "lucide-react";
import { toast } from "sonner";
import { DataTable } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { cn } from "@/lib/utils";

export type StudentRow = {
  id: string;
  studentId: string;
  name: string;
  fatherName: string | null;
  photo: string | null;
  phone: string | null;
  status: string;
  class: { id: string; name: string } | null;
  section: { name: string } | null;
  branch: { name: string };
};

const STATUSES = ["ALL", "ACTIVE", "INACTIVE", "GRADUATED", "TRANSFERRED"] as const;

export function StudentsTable({ students: initial, showBranch }: { students: StudentRow[]; showBranch: boolean }) {
  const [students, setStudents] = useState(initial);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<(typeof STATUSES)[number]>("ACTIVE");
  const [classId, setClassId] = useState("");

  const classes = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of students) if (s.class) map.set(s.class.id, s.class.name + (showBranch ? ` · ${s.branch.name}` : ""));
    return [...map.entries()].sort((a, b) => a[1].localeCompare(b[1], undefined, { numeric: true }));
  }, [students, showBranch]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return students.filter(
      (s) =>
        (status === "ALL" || s.status === status) &&
        (!classId || s.class?.id === classId) &&
        (!term ||
          s.name.toLowerCase().includes(term) ||
          s.studentId.toLowerCase().includes(term) ||
          (s.fatherName ?? "").toLowerCase().includes(term) ||
          (s.phone ?? "").includes(term))
    );
  }, [students, q, status, classId]);

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Permanently delete ${name}? Their fees, attendance and results will also be removed.`)) return;
    const res = await fetch(`/api/students/${id}`, { method: "DELETE" });
    if (res.ok) {
      setStudents((s) => s.filter((x) => x.id !== id));
      toast.success(`${name} deleted`);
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
          <Link href={`/admin/students/${row.original.id}`} className="flex items-center gap-3">
            <Avatar className="h-9 w-9">
              <AvatarImage src={row.original.photo ?? undefined} />
              <AvatarFallback name={row.original.name} className="text-xs" />
            </Avatar>
            <div className="min-w-0">
              <p className="truncate font-semibold text-slate-900 hover:text-brand-600 dark:text-white">{row.original.name}</p>
              <p className="truncate text-xs text-slate-500">
                {row.original.fatherName ? `s/o ${row.original.fatherName}` : "—"}
              </p>
            </div>
          </Link>
        ),
      },
      {
        accessorKey: "studentId",
        header: "Adm. No",
        cell: ({ row }) => <span className="font-mono text-xs text-slate-600 dark:text-slate-300">{row.original.studentId}</span>,
      },
      {
        id: "class",
        header: "Class",
        accessorFn: (r) => `${r.class?.name ?? ""}${r.section?.name ? ` · ${r.section.name}` : ""}`,
        cell: ({ getValue }) => <span>{(getValue() as string) || <span className="text-slate-400">Unassigned</span>}</span>,
      },
      ...(showBranch
        ? [
            {
              id: "branch",
              header: "Campus",
              accessorFn: (r: StudentRow) => r.branch.name,
              cell: ({ getValue }: { getValue: () => unknown }) => (
                <span className="rounded-full bg-gold-50 px-2 py-0.5 text-xs font-semibold text-gold-700 dark:bg-gold-500/10 dark:text-gold-300">
                  {getValue() as string}
                </span>
              ),
            } satisfies ColumnDef<StudentRow>,
          ]
        : []),
      {
        accessorKey: "phone",
        header: "Phone",
        cell: ({ row }) => <span className="tabular text-slate-600 dark:text-slate-300">{row.original.phone ?? "—"}</span>,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex justify-end gap-0.5">
            <Button variant="ghost" size="icon" asChild title="View profile">
              <Link href={`/admin/students/${row.original.id}`}>
                <Eye className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="ghost" size="icon" asChild title="Edit">
              <Link href={`/admin/students/${row.original.id}/edit`}>
                <Pencil className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              title="Delete"
              onClick={() => handleDelete(row.original.id, row.original.name)}
              className="hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ),
      },
    ],
    [showBranch]
  );

  if (initial.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900">
        <EmptyState
          icon={Users}
          title="No students yet"
          description="Start with your first admission. Attendance, fees and results all build on student records."
          action={
            <Button asChild>
              <Link href="/admin/students/new">
                <UserPlus className="h-4 w-4" /> New admission
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter by name, admission no, father's name or phone"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:focus:ring-slate-800"
          />
        </div>
        <select
          value={classId}
          onChange={(e) => setClassId(e.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
          aria-label="Filter by class"
        >
          <option value="">All classes</option>
          {classes.map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
        <div className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
          {STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(s)}
              className={cn(
                "whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                status === s
                  ? "bg-brand-500 text-white dark:bg-brand-300 dark:text-brand-950"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              )}
            >
              {s === "ALL" ? "All" : s.charAt(0) + s.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      <p className="text-sm text-slate-500">
        Showing <span className="tabular font-semibold text-slate-800 dark:text-slate-200">{filtered.length}</span> of{" "}
        <span className="tabular">{students.length}</span> students
      </p>

      <DataTable columns={columns} data={filtered} />
    </div>
  );
}
