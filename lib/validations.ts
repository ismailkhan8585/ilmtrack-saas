import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Valid email required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type LoginInput = z.infer<typeof loginSchema>;

const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? v : undefined));

export const studentSchema = z.object({
  studentId: z.string().trim().min(1, "Admission number is required"),
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  fatherName: z.string().optional(),
  motherName: z.string().optional(),
  dob: z.string().optional(),
  admissionDate: z.string().optional(),
  gender: z.enum(["Male", "Female", "Other"]).optional(),
  cnic: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  classId: z.string().optional(),
  sectionId: z.string().optional(),
  /** Only honoured for the owner (new admissions and branch transfers). */
  branchId: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "GRADUATED", "TRANSFERRED"]),
  bloodGroup: z.string().max(5).optional(),
  religion: z.string().max(40).optional(),
  fatherCnic: z.string().max(20).optional(),
  fatherOccupation: z.string().max(80).optional(),
  emergencyPhone: z.string().max(20).optional(),
  previousSchool: z.string().max(120).optional(),
  medicalNotes: z.string().max(1000).optional(),
  transportRouteId: z.string().optional(),
  pickupStop: z.string().max(120).optional(),
  leftAt: z.string().optional(),
  leavingReason: z.string().max(200).optional(),
  /** New admissions from an enquiry: the enquiry is marked Admitted. */
  enquiryId: z.string().optional(),
});

export const feeCollectSchema = z.object({
  studentId: z.string().min(1),
  feeIds: z.array(z.string()).min(1),
  discount: z.number().int("Discount must be in whole rupees").min(0).default(0),
  note: z.string().trim().max(200).optional(),
  paymentMethod: z.enum(["CASH", "JAZZCASH", "EASYPAISA", "BANK"]).default("CASH"),
});

export const attendanceBulkSchema = z.object({
  classId: z.string().optional(),
  sectionId: z.string().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  records: z
    .array(
      z.object({
        studentId: z.string(),
        status: z.enum(["PRESENT", "ABSENT", "LEAVE", "LATE"]),
      })
    )
    .min(1, "No students to mark"),
});

export const resultEntrySchema = z.object({
  examId: z.string(),
  subjectId: z.string(),
  entries: z
    .array(
      z.object({
        studentId: z.string(),
        marksObtained: z.number().min(0),
        totalMarks: z.number().min(1),
      })
    )
    .min(1),
});

export const branchSchema = z.object({
  name: z.string().trim().min(2, "Branch name is required"),
  code: z
    .string()
    .trim()
    .min(2, "Code must be 2–12 characters")
    .max(12, "Code must be 2–12 characters")
    .regex(/^[A-Za-z0-9-]+$/, "Use letters, numbers, and dashes only")
    .transform((v) => v.toUpperCase()),
  city: optionalText,
  address: optionalText,
  phone: optionalText,
  email: z.string().trim().email().optional().or(z.literal("")).transform((v) => v || undefined),
  principalName: optionalText,
  admin: z
    .object({
      name: z.string().trim().min(2),
      email: z.string().trim().toLowerCase().email(),
      password: z.string().min(8, "Password must be at least 8 characters"),
    })
    .optional(),
});

export const branchUpdateSchema = z.object({
  name: z.string().trim().min(2).optional(),
  city: optionalText,
  address: optionalText,
  phone: optionalText,
  email: z.string().trim().email().optional().or(z.literal("")).transform((v) => v || undefined),
  principalName: optionalText,
  /** Owner only. */
  isActive: z.boolean().optional(),
});

export type StudentInput = z.infer<typeof studentSchema>;
export type FeeCollectInput = z.infer<typeof feeCollectSchema>;
export type BranchInput = z.input<typeof branchSchema>;
