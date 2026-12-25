"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ArrowLeftRight, Building2, Bus, GraduationCap, HeartPulse, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { studentSchema, type StudentInput } from "@/lib/validations";

type ClassOption = {
  id: string;
  name: string;
  branchId: string;
  sections: { id: string; name: string }[];
};

type BranchOption = { id: string; name: string; code: string; isActive: boolean };

export type RouteOption = { id: string; name: string; branchId: string; monthlyFare: number };

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const selectClass =
  "mt-1.5 flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-950 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-1 disabled:opacity-60 dark:border-gray-600 dark:bg-slate-900 dark:text-white";

export function StudentForm({
  defaultValues,
  studentId,
  classes = [],
  branches,
  routes = [],
}: {
  defaultValues?: Partial<StudentInput>;
  studentId?: string;
  classes?: ClassOption[];
  /** Owner only: lets them choose (or transfer to) a campus. */
  branches?: BranchOption[];
  routes?: RouteOption[];
}) {
  const router = useRouter();
  const isEdit = Boolean(studentId);
  const originalBranch = defaultValues?.branchId;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<StudentInput>({
    resolver: zodResolver(studentSchema),
    defaultValues: { status: "ACTIVE", ...defaultValues },
  });

  // eslint-disable-next-line react-hooks/incompatible-library
  const branchId = watch("branchId");
  const classId = watch("classId");
  const branchClasses = branchId ? classes.filter((c) => c.branchId === branchId) : classes;
  const selectedClass = branchClasses.find((c) => c.id === classId);
  const transferring = isEdit && !!originalBranch && branchId !== originalBranch;
  const status = watch("status");
  const branchRoutes = branchId ? routes.filter((r) => r.branchId === branchId) : routes;

  async function onSubmit(data: StudentInput) {
    if (transferring) {
      const to = branches?.find((b) => b.id === data.branchId)?.name;
      if (!confirm(`Transfer this student to ${to}? Their class and section will be reset if you have not chosen new ones.`)) {
        return;
      }
    }

    const res = await fetch(isEdit ? `/api/students/${studentId}` : "/api/students", {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      const message =
        typeof err.error === "string"
          ? err.error
          : (Object.values(err.error?.fieldErrors ?? {}).flat()[0] as string | undefined) ?? "Failed to save student";
      toast.error(message);
      return;
    }

    const { student } = await res.json();
    toast.success(isEdit ? (transferring ? "Student transferred" : "Student updated") : `${student.name} admitted`);
    router.push(`/admin/students/${student.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {branches && (
        <Section icon={Building2} title="Campus" description={isEdit ? "Change the campus to transfer this student." : "Which branch is this admission for?"}>
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <Label required>Branch</Label>
              <select
                className={selectClass}
                value={branchId ?? ""}
                onChange={(e) => {
                  setValue("branchId", e.target.value);
                  setValue("classId", "");
                  setValue("sectionId", "");
                }}
              >
                <option value="" disabled>
                  Select a campus
                </option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id} disabled={!b.isActive && b.id !== originalBranch}>
                    {b.name} ({b.code}){b.isActive ? "" : " — inactive"}
                  </option>
                ))}
              </select>
            </div>
            {transferring && (
              <div className="flex items-start gap-2 self-end rounded-xl bg-gold-50 p-3 text-sm text-gold-700 dark:bg-gold-500/10 dark:text-gold-300">
                <ArrowLeftRight className="mt-0.5 h-4 w-4 shrink-0" />
                This saves as a branch transfer. Past fees and attendance stay with the original campus.
              </div>
            )}
          </div>
        </Section>
      )}

      <Section icon={UserRound} title="Student details">
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <Label htmlFor="studentId" required>Admission number</Label>
            <Input id="studentId" className="mt-1.5 font-mono" error={errors.studentId?.message} {...register("studentId")} />
          </div>
          <div>
            <Label htmlFor="name" required>Full name</Label>
            <Input id="name" className="mt-1.5" error={errors.name?.message} {...register("name")} />
          </div>
          <div>
            <Label htmlFor="dob">Date of birth</Label>
            <Input id="dob" type="date" className="mt-1.5" {...register("dob")} />
          </div>
          <div>
            <Label htmlFor="gender">Gender</Label>
            <select id="gender" className={selectClass} {...register("gender", { setValueAs: (v) => v || undefined })}>
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <Label htmlFor="admissionDate">Admission date</Label>
            <Input id="admissionDate" type="date" className="mt-1.5" {...register("admissionDate")} />
          </div>
          <div>
            <Label htmlFor="cnic">B-Form / CNIC</Label>
            <Input id="cnic" placeholder="35201-1234567-1" className="mt-1.5" {...register("cnic")} />
          </div>
          <div>
            <Label htmlFor="status">Status</Label>
            <select id="status" className={selectClass} {...register("status")}>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="GRADUATED">Graduated</option>
              <option value="TRANSFERRED">Left / transferred out</option>
            </select>
          </div>
        </div>
      </Section>

      <Section icon={GraduationCap} title="Class placement">
        {branchClasses.length === 0 ? (
          <p className="text-sm text-slate-500">
            {branches && !branchId
              ? "Choose a campus first to see its classes."
              : "This campus has no classes yet. You can add classes later and place the student then."}
          </p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <Label htmlFor="classId">Class</Label>
              <select
                id="classId"
                className={selectClass}
                value={classId ?? ""}
                onChange={(e) => {
                  setValue("classId", e.target.value);
                  setValue("sectionId", "");
                }}
              >
                <option value="">Not assigned</option>
                {branchClasses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="sectionId">Section</Label>
              <select
                id="sectionId"
                className={selectClass}
                value={watch("sectionId") ?? ""}
                onChange={(e) => setValue("sectionId", e.target.value)}
                disabled={!selectedClass || selectedClass.sections.length === 0}
              >
                <option value="">{selectedClass?.sections.length ? "Select section" : "No sections"}</option>
                {selectedClass?.sections.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </Section>

      <Section icon={UserRound} title="Guardian & contact">
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <Label htmlFor="fatherName">Father / guardian name</Label>
            <Input id="fatherName" className="mt-1.5" {...register("fatherName")} />
          </div>
          <div>
            <Label htmlFor="motherName">Mother name</Label>
            <Input id="motherName" className="mt-1.5" {...register("motherName")} />
          </div>
          <div>
            <Label htmlFor="phone">Phone (WhatsApp)</Label>
            <Input id="phone" className="mt-1.5" placeholder="0300 1234567" {...register("phone")} />
          </div>
          <div>
            <Label htmlFor="emergencyPhone">Emergency phone</Label>
            <Input id="emergencyPhone" className="mt-1.5" placeholder="Second number to call" {...register("emergencyPhone")} />
          </div>
          <div>
            <Label htmlFor="fatherCnic">Father&apos;s CNIC</Label>
            <Input id="fatherCnic" className="mt-1.5" placeholder="35202-1234567-1" {...register("fatherCnic")} />
          </div>
          <div>
            <Label htmlFor="fatherOccupation">Father&apos;s occupation</Label>
            <Input id="fatherOccupation" className="mt-1.5" {...register("fatherOccupation")} />
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="address">Home address</Label>
            <Input id="address" className="mt-1.5" {...register("address")} />
          </div>
        </div>
      </Section>

      <Section icon={HeartPulse} title="Background & health">
        <div className="grid gap-5 md:grid-cols-3">
          <div>
            <Label htmlFor="bloodGroup">Blood group</Label>
            <select id="bloodGroup" className={selectClass} {...register("bloodGroup")}>
              <option value="">Unknown</option>
              {BLOOD_GROUPS.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="religion">Religion</Label>
            <Input id="religion" className="mt-1.5" {...register("religion")} />
          </div>
          <div>
            <Label htmlFor="previousSchool">Previous school</Label>
            <Input id="previousSchool" className="mt-1.5" {...register("previousSchool")} />
          </div>
          <div className="md:col-span-3">
            <Label htmlFor="medicalNotes">Medical notes</Label>
            <textarea
              id="medicalNotes"
              rows={2}
              placeholder="Allergies, conditions or medication staff should know about"
              className="mt-1.5 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-gray-600 dark:bg-slate-900"
              {...register("medicalNotes")}
            />
          </div>
        </div>
      </Section>

      <Section icon={Bus} title="Transport">
        {branchRoutes.length === 0 ? (
          <p className="text-sm text-slate-500">No transport routes at this campus yet. Add them under Transport → Routes.</p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <Label htmlFor="transportRouteId">Route</Label>
              <select id="transportRouteId" className={selectClass} {...register("transportRouteId")}>
                <option value="">Doesn&apos;t use school transport</option>
                {branchRoutes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} · Rs. {r.monthlyFare.toLocaleString("en-PK")}/month
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="pickupStop">Pick-up stop</Label>
              <Input id="pickupStop" className="mt-1.5" {...register("pickupStop")} />
            </div>
          </div>
        )}
      </Section>

      {status && status !== "ACTIVE" && (
        <Section icon={GraduationCap} title="Leaving details">
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <Label htmlFor="leftAt">Date of leaving</Label>
              <Input id="leftAt" type="date" className="mt-1.5" {...register("leftAt")} />
            </div>
            <div>
              <Label htmlFor="leavingReason">Reason</Label>
              <Input id="leavingReason" className="mt-1.5" placeholder="e.g. Family relocated to Islamabad" {...register("leavingReason")} />
            </div>
          </div>
        </Section>
      )}

      <div className="sticky bottom-[calc(var(--bottom-nav)+0.75rem)] z-10 flex justify-end gap-3 max-sm:[&>button]:flex-1 lg:bottom-4 rounded-2xl border border-slate-200 bg-white/90 p-3 shadow-lg backdrop-blur dark:border-slate-700 dark:bg-slate-900/90">
        <Button type="button" variant="secondary" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" variant={isEdit ? "primary" : "gold"} loading={isSubmitting}>
          {isEdit ? (transferring ? "Save & transfer" : "Save changes") : "Admit student"}
        </Button>
      </div>
    </form>
  );
}

function Section({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: typeof UserRound;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <div className="mb-5 flex items-start gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-slate-800 dark:text-brand-200">
          <Icon className="h-4 w-4" />
        </span>
        <div>
          <h2 className="font-display font-semibold text-slate-900 dark:text-white">{title}</h2>
          {description && <p className="text-sm text-slate-500">{description}</p>}
        </div>
      </div>
      {children}
    </Card>
  );
}
