"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn, formatCurrency, formatDate, formatPeriod } from "@/lib/utils";

const tabs = ["Overview", "Fees", "Attendance", "Results", "Records"] as const;

type RecordItem = {
  id: string;
  date: Date;
  kind: "merit" | "incident" | "certificate" | "promotion";
  title: string;
  detail: string | null;
  href?: string;
};

const RECORD_STYLE: Record<RecordItem["kind"], { label: string; className: string }> = {
  merit: { label: "Merit", className: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300" },
  incident: { label: "Incident", className: "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300" },
  certificate: { label: "Certificate", className: "bg-gold-50 text-gold-700 dark:bg-gold-500/10 dark:text-gold-300" },
  promotion: { label: "Promotion", className: "bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300" },
};

type Fee = { id: string; type: string; month: number; year: number; amount: number; status: string;
  paidAt: Date | null;
  payment: { id: string; receiptNumber: string } | null;
};
type Attendance = { date: Date; status: string };
type Result = {
  marksObtained: number;
  totalMarks: number;
  grade: string | null;
  exam: { id: string; name: string };
  subject: { name: string };
};
type Exam = { id: string; name: string };
type Details = {
  motherName: string | null;
  gender: string | null;
  cnic: string;
  address: string | null;
  parentAccount: string | null;
  admittedOn: string;
  bloodGroup: string | null;
  medicalNotes: string | null;
  emergencyPhone: string | null;
  fatherOccupation: string | null;
  previousSchool: string | null;
  transport: string | null;
  leaving: string | null;
};

const attendanceDot: Record<string, string> = {
  PRESENT: "bg-emerald-500",
  LATE: "bg-amber-500",
  ABSENT: "bg-red-500",
  LEAVE: "bg-indigo-500",
};

export function StudentProfileTabs({
  studentId,
  fees,
  attendances,
  results,
  exams,
  records,
  details,
}: {
  studentId: string;
  fees: Fee[];
  attendances: Attendance[];
  results: Result[];
  exams: Exam[];
  records: RecordItem[];
  details: Details;
}) {
  const [active, setActive] = useState<(typeof tabs)[number]>("Overview");

  const present = attendances.filter((a) => a.status === "PRESENT" || a.status === "LATE").length;
  const attendanceRate = attendances.length > 0 ? Math.round((present / attendances.length) * 100) : null;
  const unpaid = fees.filter((f) => f.status !== "PAID");
  const due = unpaid.reduce((s, f) => s + f.amount, 0);

  const byExam = new Map<string, { exam: Exam; rows: Result[] }>();
  for (const r of results) {
    const entry = byExam.get(r.exam.id) ?? { exam: r.exam, rows: [] };
    entry.rows.push(r);
    byExam.set(r.exam.id, entry);
  }

  return (
    <div className="mt-6">
      <div className="flex gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={active === tab}
            onClick={() => setActive(tab)}
            className={cn(
              "flex-1 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold transition",
              active === tab
                ? "bg-brand-500 text-white shadow-sm dark:bg-brand-300 dark:text-brand-950"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      <Card className="mt-4">
        {active === "Overview" && (
          <div className="space-y-6">
            {details.medicalNotes && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200">
                <span className="font-semibold">Medical note: </span>
                {details.medicalNotes}
              </div>
            )}
            <div className="stat-grid grid gap-4 sm:grid-cols-3">
              <Tile label="Attendance (last 60 days)" value={attendanceRate === null ? "—" : `${attendanceRate}%`} tone="emerald" />
              <Tile label="Fees due" value={formatCurrency(due)} sub={`${unpaid.length} unpaid`} tone={due > 0 ? "rose" : "emerald"} />
              <Tile label="Exam records" value={String(byExam.size)} sub={`${results.length} subject marks`} tone="brand" />
            </div>
            <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
              <Detail label="Mother name" value={details.motherName} />
              <Detail label="Gender" value={details.gender} />
              <Detail label="B-Form / CNIC" value={details.cnic || null} />
              <Detail label="Admitted on" value={details.admittedOn} />
              <Detail label="Address" value={details.address} />
              <Detail label="Parent portal account" value={details.parentAccount ?? "Not linked"} />
              <Detail label="Emergency phone" value={details.emergencyPhone} />
              <Detail label="Father's occupation" value={details.fatherOccupation} />
              <Detail label="Blood group" value={details.bloodGroup} />
              <Detail label="Previous school" value={details.previousSchool} />
              <Detail label="School transport" value={details.transport ?? "Not using"} />
              {details.leaving && <Detail label="Left school" value={details.leaving} />}
            </dl>
          </div>
        )}

        {active === "Records" &&
          (records.length === 0 ? (
            <Empty text="No merits, incidents, certificates or promotions recorded yet." />
          ) : (
            <ol className="relative space-y-5 border-l border-slate-200 pl-6 dark:border-slate-700">
              {records.map((r) => (
                <li key={r.id} className="relative">
                  <span className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-white bg-brand-500 dark:border-slate-900" />
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold", RECORD_STYLE[r.kind].className)}>{RECORD_STYLE[r.kind].label}</span>
                    <span className="text-xs text-slate-500">{formatDate(r.date)}</span>
                  </div>
                  <p className="mt-1 font-medium">{r.title}</p>
                  {r.detail &&
                    (r.href ? (
                      <a href={r.href} target="_blank" rel="noopener noreferrer" className="font-mono text-xs text-brand-600 hover:underline">
                        {r.detail} · Print
                      </a>
                    ) : (
                      <p className="text-sm text-slate-500">{r.detail}</p>
                    ))}
                </li>
              ))}
            </ol>
          ))}

        {active === "Fees" &&
          (fees.length === 0 ? (
            <Empty text="No fee records yet." />
          ) : (
            <Table cards head={["Fee", "Period", "Amount", "Status", "Paid on", "Receipt"]}>
              {fees.map((f) => (
                <tr key={f.id}>
                  <td data-label="Fee" className="py-3 font-medium">{f.type}</td>
                  <td data-label="Period">{formatPeriod(f.month, f.year)}</td>
                  <td data-label="Amount" className="tabular">{formatCurrency(f.amount)}</td>
                  <td data-label="Status">
                    <StatusBadge status={f.status} />
                  </td>
                  <td data-label="Paid on" data-cell={f.paidAt ? undefined : "empty"} className="text-slate-500">{f.paidAt ? formatDate(f.paidAt) : "—"}</td>
                  <td data-label="Receipt" data-cell={f.payment ? undefined : "empty"}>
                    {f.payment ? (
                      <a
                        href={`/api/fees/receipt?paymentId=${f.payment.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-xs font-medium text-brand-600 hover:underline dark:text-brand-200"
                      >
                        {f.payment.receiptNumber}
                      </a>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </Table>
          ))}

        {active === "Attendance" &&
          (attendances.length === 0 ? (
            <Empty text="No attendance recorded yet." />
          ) : (
            <div>
              <div className="flex flex-wrap gap-1.5">
                {[...attendances].reverse().map((a, i) => (
                  <span
                    key={i}
                    title={`${formatDate(a.date)}: ${a.status}`}
                    className={cn("h-6 w-6 rounded-md", attendanceDot[a.status] ?? "bg-slate-300")}
                  />
                ))}
              </div>
              <ul className="mt-5 flex flex-wrap gap-4 text-xs text-slate-600 dark:text-slate-300">
                {Object.entries(attendanceDot).map(([status, cls]) => (
                  <li key={status} className="flex items-center gap-1.5">
                    <span className={cn("h-3 w-3 rounded", cls)} />
                    {status.charAt(0) + status.slice(1).toLowerCase()} ·{" "}
                    <span className="tabular font-semibold">{attendances.filter((a) => a.status === status).length}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-slate-400">Oldest on the left, most recent on the right. Hover over a day (or press and hold) for its date.</p>
            </div>
          ))}

        {active === "Results" && (
          <div className="space-y-6">
            {exams.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {exams.map((exam) => (
                  <Button
                    key={exam.id}
                    variant="secondary"
                    size="sm"
                    onClick={() => window.open(`/api/results/report-card?studentId=${studentId}&examId=${exam.id}`, "_blank")}
                  >
                    <Download className="h-4 w-4" /> {exam.name} report card
                  </Button>
                ))}
              </div>
            )}
            {byExam.size === 0 ? (
              <Empty text="No results entered yet." />
            ) : (
              [...byExam.values()].map(({ exam, rows }) => {
                const got = rows.reduce((s, r) => s + r.marksObtained, 0);
                const total = rows.reduce((s, r) => s + r.totalMarks, 0);
                return (
                  <div key={exam.id}>
                    <div className="mb-2 flex items-baseline justify-between">
                      <h3 className="font-display font-semibold">{exam.name}</h3>
                      <p className="tabular text-sm text-slate-500">
                        {got}/{total} · {total ? Math.round((got / total) * 100) : 0}%
                      </p>
                    </div>
                    <Table head={["Subject", "Marks", "Grade"]}>
                      {rows.map((r, i) => (
                        <tr key={i}>
                          <td className="py-2.5">{r.subject.name}</td>
                          <td className="tabular">
                            {r.marksObtained}/{r.totalMarks}
                          </td>
                          <td className="font-semibold">{r.grade}</td>
                        </tr>
                      ))}
                    </Table>
                  </div>
                );
              })
            )}
          </div>
        )}
      </Card>
    </div>
  );
}

function Tile({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone: "emerald" | "rose" | "brand" }) {
  const tones = {
    emerald: "bg-emerald-50 dark:bg-emerald-500/10",
    rose: "bg-rose-50 dark:bg-rose-500/10",
    brand: "bg-brand-50 dark:bg-slate-800",
  };
  return (
    <div className={cn("rounded-2xl p-4", tones[tone])}>
      <p className="text-sm text-slate-600 dark:text-slate-300">{label}</p>
      <p className="tabular mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
      {sub && <p className="text-xs text-slate-500">{sub}</p>}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex justify-between gap-4 border-b border-slate-100 pb-2 dark:border-slate-800">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-right font-medium text-slate-900 dark:text-white">{value ?? "—"}</dd>
    </div>
  );
}

/** `cards`: on phones, show each row as a card (cells need data-label). */
function Table({ head, children, cards }: { head: string[]; children: React.ReactNode; cards?: boolean }) {
  return (
    <div className={cn("overflow-x-auto", cards && "max-sm:-mx-4")}>
      <table className={cn("w-full text-sm", cards && "card-table")}>
        <thead>
          <tr className="border-b border-slate-100 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800">
            {head.map((h) => (
              <th key={h} className="pb-2 pr-4">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">{children}</tbody>
      </table>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="py-10 text-center text-sm text-slate-500">{text}</p>;
}
