import Link from "next/link";
import { Users } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EmptyStudents() {
  return (
    <div className="flex flex-col items-center py-16 text-center">
      <div className="rounded-full bg-brand-500/10 p-6">
        <Users className="h-12 w-12 text-brand-500" />
      </div>
      <h3 className="mt-6 font-display text-xl font-semibold">No students yet</h3>
      <p className="mt-2 max-w-sm text-gray-600">
        Add your first student to start managing attendance, fees, and results.
      </p>
      <Button className="mt-6" asChild>
        <Link href="/school-admin/students/new">Add Student</Link>
      </Button>
    </div>
  );
}
