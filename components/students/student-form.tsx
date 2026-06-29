"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { studentSchema, type StudentInput } from "@/lib/validations";

type ClassOption = { id: string; name: string; sections: { id: string; name: string }[] };

export function StudentForm({
  defaultValues,
  studentId,
  classes = [],
}: {
  defaultValues?: Partial<StudentInput>;
  studentId?: string;
  classes?: ClassOption[];
}) {
  const router = useRouter();
  const isEdit = Boolean(studentId);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<StudentInput>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      status: "ACTIVE",
      ...defaultValues,
    },
  });

  // eslint-disable-next-line react-hooks/incompatible-library
  const classId = watch("classId");
  const selectedClass = classes.find((c) => c.id === classId);

  async function onSubmit(data: StudentInput) {
    const url = isEdit ? `/api/students/${studentId}` : "/api/students";
    const method = isEdit ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json();
      toast.error(err.error?.message ?? "Failed to save student");
      return;
    }

    toast.success(isEdit ? "Student updated" : "Student created");
    router.push("/school-admin/students");
    router.refresh();
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-6 md:grid-cols-2">
          <div>
            <Label htmlFor="studentId" required>Student ID</Label>
            <Input id="studentId" className="mt-1.5" error={errors.studentId?.message} {...register("studentId")} />
          </div>
          <div>
            <Label htmlFor="name" required>Full Name</Label>
            <Input id="name" className="mt-1.5" error={errors.name?.message} {...register("name")} />
          </div>
          <div>
            <Label htmlFor="fatherName">Father Name</Label>
            <Input id="fatherName" className="mt-1.5" {...register("fatherName")} />
          </div>
          <div>
            <Label htmlFor="motherName">Mother Name</Label>
            <Input id="motherName" className="mt-1.5" {...register("motherName")} />
          </div>
          <div>
            <Label htmlFor="dob">Date of Birth</Label>
            <Input id="dob" type="date" className="mt-1.5" {...register("dob")} />
          </div>
          <div>
            <Label>Gender</Label>
            <Select
              value={watch("gender") ?? ""}
              onValueChange={(v) => setValue("gender", v as StudentInput["gender"])}
            >
              <SelectTrigger className="mt-1.5">
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Male">Male</SelectItem>
                <SelectItem value="Female">Female</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" className="mt-1.5" {...register("phone")} />
          </div>
          <div>
            <Label htmlFor="cnic">CNIC</Label>
            <Input id="cnic" placeholder="35201-1234567-1" className="mt-1.5" {...register("cnic")} />
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="address">Address</Label>
            <Input id="address" className="mt-1.5" {...register("address")} />
          </div>
          {classes.length > 0 && (
            <>
              <div>
                <Label>Class</Label>
                <Select value={classId ?? ""} onValueChange={(v) => { setValue("classId", v); setValue("sectionId", ""); }}>
                  <SelectTrigger className="mt-1.5">
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Section</Label>
                <Select
                  value={watch("sectionId") ?? ""}
                  onValueChange={(v) => setValue("sectionId", v)}
                  disabled={!selectedClass}
                >
                  <SelectTrigger className="mt-1.5">
                    <SelectValue placeholder="Select section" />
                  </SelectTrigger>
                  <SelectContent>
                    {selectedClass?.sections.map((s) => (
                      <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}
          <div className="md:col-span-2 flex gap-3">
            <Button type="submit" loading={isSubmitting}>
              {isEdit ? "Update Student" : "Create Student"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => router.back()}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
