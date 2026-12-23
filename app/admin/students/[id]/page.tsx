import Link from "next/link";
import { notFound } from "next/navigation";
import { Building2, Calendar, HandCoins, Pencil, Phone, UserRound } from "lucide-react";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { prisma } from "@/lib/prisma";
import { scopeWhere } from "@/lib/scope";
import { formatDate, maskCnic } from "@/lib/utils";
import { requireAdminScope } from "@/lib/server-data";
import { StudentProfileTabs } from "./student-profile-tabs";

export default async function StudentProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { scope } = await requireAdminScope();

  const student = await prisma.student.findFirst({
    where: { id, ...scopeWhere(scope) },
    include: {
      class: true,
      section: true,
      branch: { select: { name: true, code: true } },
      parent: { select: { name: true, email: true } },
      transportRoute: { select: { name: true } },
      disciplineRecords: { orderBy: { date: "desc" }, take: 30, select: { id: true, date: true, type: true, title: true, actionTaken: true } },
      certificates: { orderBy: { issuedAt: "desc" }, select: { id: true, serialNumber: true, type: true, issuedAt: true } },
      promotions: { orderBy: { promotedAt: "desc" }, select: { id: true, promotedAt: true, outcome: true, fromClassName: true, toClassName: true } },
      fees: {
        orderBy: [{ year: "desc" }, { month: "desc" }],
        take: 24,
        include: { payment: { select: { id: true, receiptNumber: true } } },
      },
      attendances: { orderBy: { date: "desc" }, take: 60 },
      results: {
        include: { exam: true, subject: true },
        orderBy: { createdAt: "desc" },
        take: 60,
      },
    },
  });
  if (!student) notFound();

  const exams = student.classId
    ? await prisma.exam.findMany({
        where: { branchId: student.branchId, classId: student.classId },
        orderBy: { startDate: "desc" },
        take: 6,
        select: { id: true, name: true },
      })
    : [];

  const facts = [
    { icon: Building2, label: "Campus", value: student.branch.name },
    { icon: UserRound, label: "Father / guardian", value: student.fatherName },
    { icon: Phone, label: "Phone", value: student.phone },
    { icon: Calendar, label: "Date of birth", value: student.dob ? formatDate(student.dob) : null },
  ];

  return (
    <PageWrapper>
      <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900/80">
        <div className="hero-mesh relative h-28 sm:h-32">
          <div className="bg-dots absolute inset-0 opacity-60" />
        </div>
        <div className="flex flex-col gap-5 px-6 pb-6 sm:flex-row sm:items-end">
          <Avatar className="-mt-12 h-24 w-24 border-4 border-white shadow-xl dark:border-slate-900">
            <AvatarImage src={student.photo ?? undefined} />
            <AvatarFallback name={student.name} className="text-2xl" />
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">{student.name}</h1>
              <StatusBadge status={student.status} />
            </div>
            <p className="mt-1 text-sm text-slate-500">
              <span className="font-mono">{student.studentId}</span>
              {student.class ? ` · ${student.class.name}` : " · No class assigned"}
              {student.section ? ` · ${student.section.name}` : ""}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" asChild>
              <Link href={`/admin/students/${id}/edit`}>
                <Pencil className="h-4 w-4" /> Edit
              </Link>
            </Button>
            <Button variant="gold" asChild>
              <Link href={`/admin/fees/collect?student=${id}`}>
                <HandCoins className="h-4 w-4" /> Collect fee
              </Link>
            </Button>
          </div>
        </div>
        <dl className="grid border-t border-slate-100 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800">
          {facts.map((f) => (
            <div key={f.label} className="flex items-center gap-3 border-slate-100 px-6 py-4 sm:border-r last:border-r-0 dark:border-slate-800">
              <f.icon className="h-4 w-4 shrink-0 text-slate-400" />
              <div className="min-w-0">
                <dt className="text-xs text-slate-500">{f.label}</dt>
                <dd className="truncate text-sm font-medium text-slate-900 dark:text-white">{f.value ?? "—"}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>

      <StudentProfileTabs
        studentId={id}
        fees={student.fees}
        attendances={student.attendances}
        results={student.results}
        exams={exams}
        records={[
          ...student.disciplineRecords.map((r) => ({
            id: r.id,
            date: r.date,
            kind: r.type === "MERIT" ? ("merit" as const) : ("incident" as const),
            title: r.title,
            detail: r.actionTaken,
          })),
          ...student.certificates.map((c) => ({
            id: c.id,
            date: c.issuedAt,
            kind: "certificate" as const,
            title: `${{ LEAVING: "School leaving", CHARACTER: "Character", BONAFIDE: "Bonafide" }[c.type]} certificate issued`,
            detail: c.serialNumber,
            href: `/api/certificates/${c.id}`,
          })),
          ...student.promotions.map((p) => ({
            id: p.id,
            date: p.promotedAt,
            kind: "promotion" as const,
            title:
              p.outcome === "PROMOTED"
                ? `Promoted from ${p.fromClassName} to ${p.toClassName}`
                : p.outcome === "GRADUATED"
                  ? `Passed out from ${p.fromClassName}`
                  : `Held back in ${p.fromClassName}`,
            detail: null,
          })),
        ].sort((a, b) => +b.date - +a.date)}
        details={{
          motherName: student.motherName,
          gender: student.gender,
          cnic: maskCnic(student.cnic),
          address: student.address,
          parentAccount: student.parent ? `${student.parent.name} (${student.parent.email})` : null,
          admittedOn: formatDate(student.admissionDate),
          bloodGroup: student.bloodGroup,
          medicalNotes: student.medicalNotes,
          emergencyPhone: student.emergencyPhone,
          fatherOccupation: student.fatherOccupation,
          previousSchool: student.previousSchool,
          transport: student.transportRoute
            ? `${student.transportRoute.name}${student.pickupStop ? ` · ${student.pickupStop}` : ""}`
            : null,
          leaving: student.leftAt ? `${formatDate(student.leftAt)}${student.leavingReason ? ` · ${student.leavingReason}` : ""}` : null,
        }}
      />
    </PageWrapper>
  );
}
