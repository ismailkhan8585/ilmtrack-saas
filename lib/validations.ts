import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Valid email required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Valid email required"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6, "OTP must be 6 digits"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const studentSchema = z.object({
  studentId: z.string().min(1),
  name: z.string().min(2),
  fatherName: z.string().optional(),
  motherName: z.string().optional(),
  dob: z.string().optional(),
  gender: z.enum(["Male", "Female", "Other"]).optional(),
  cnic: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  classId: z.string().optional(),
  sectionId: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "GRADUATED", "TRANSFERRED"]),
});

export const feeCollectSchema = z.object({
  studentId: z.string().min(1),
  feeIds: z.array(z.string()).min(1),
  discount: z.number().min(0).default(0),
  paymentMethod: z.enum(["CASH", "JAZZCASH", "EASYPAISA", "BANK"]).default("CASH"),
});

export const attendanceBulkSchema = z.object({
  classId: z.string().min(1),
  sectionId: z.string().optional(),
  date: z.string(),
  records: z.array(
    z.object({
      studentId: z.string(),
      status: z.enum(["PRESENT", "ABSENT", "LEAVE", "LATE"]),
    })
  ),
});

export const resultEntrySchema = z.object({
  examId: z.string(),
  subjectId: z.string(),
  entries: z.array(
    z.object({
      studentId: z.string(),
      marksObtained: z.number().min(0),
      totalMarks: z.number().min(1),
    })
  ),
});

export const schoolSchema = z.object({
  name: z.string().min(2),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  plan: z.enum(["BASIC", "STANDARD", "PREMIUM"]).default("BASIC"),
});

export type StudentInput = z.infer<typeof studentSchema>;
export type FeeCollectInput = z.infer<typeof feeCollectSchema>;
