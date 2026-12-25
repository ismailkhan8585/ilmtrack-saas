import { Building2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/badge";
import type { PortalStudent } from "@/lib/student-portal";

export function StudentHero({ student, greeting }: { student: PortalStudent; greeting?: string }) {
  return (
    <div className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-800 to-brand-950 p-5 text-white shadow-lg sm:p-8">
      <div className="bg-dots-dark pointer-events-none absolute inset-0 opacity-40" />
      <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-gold-400/25 blur-3xl" />
      <div className="relative flex flex-wrap items-center gap-4 sm:flex-nowrap sm:gap-5">
        <Avatar className="h-14 w-14 border-2 sm:h-20 sm:w-20 sm:border-4 border-white/20">
          <AvatarImage src={student.photo ?? undefined} />
          <AvatarFallback name={student.name} className="text-xl" />
        </Avatar>
        <div className="min-w-0 flex-1 max-sm:basis-[65%]">
          {greeting && <p className="text-xs font-medium text-gold-300 sm:text-sm">{greeting}</p>}
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-xl font-bold sm:text-3xl">{student.name}</h1>
            {student.status !== "ACTIVE" && <StatusBadge status={student.status} />}
          </div>
          <p className="mt-1 text-sm text-brand-100">
            <span className="font-mono">{student.studentId}</span>
            {student.class ? ` · ${student.class.name}` : ""}
            {student.section ? ` · Section ${student.section.name}` : ""}
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium ring-1 sm:px-3.5 sm:py-1.5 sm:text-sm ring-inset ring-white/20">
          <Building2 className="h-4 w-4 text-gold-300" /> {student.branch.name}
        </span>
      </div>
    </div>
  );
}
