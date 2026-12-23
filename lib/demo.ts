/**
 * Public demo mode.
 *
 * With DEMO_MODE="true" the site becomes a live product demo: visitors sign
 * in with one click as any role, a banner explains that data resets nightly,
 * and actions that cost money or could lock visitors out are switched off.
 *
 * Never enable it on a database that holds a real school's data: the nightly
 * reset (`npm run demo:reset`) wipes and re-seeds every school record.
 */
export function isDemoMode() {
  return process.env.DEMO_MODE === "true";
}

export type DemoRole = "OWNER" | "BRANCH_ADMIN" | "TEACHER" | "PARENT" | "STUDENT";

/** The seeded accounts behind each "Try as…" button (see prisma/seed.ts). */
export const DEMO_ACCOUNTS: Record<DemoRole, { email: string; title: string; person: string; blurb: string }> = {
  OWNER: {
    email: "owner@alnoor.edu.pk",
    title: "School owner",
    person: "Muhammad Rizwan",
    blurb: "All three campuses at a glance: fees, attendance, payroll, profit & loss.",
  },
  BRANCH_ADMIN: {
    email: "admin.gulberg@alnoor.edu.pk",
    title: "Campus admin",
    person: "Kashif Mahmood · Gulberg",
    blurb: "Run one campus: admissions, fee counter, attendance, staff and reports.",
  },
  TEACHER: {
    email: "teacher@alnoor.edu.pk",
    title: "Teacher",
    person: "Sana Iqbal · Gulberg",
    blurb: "Mark attendance, post homework, enter results, apply for leave.",
  },
  PARENT: {
    email: "parent@alnoor.edu.pk",
    title: "Parent",
    person: "Abdul Rehman · 2 children",
    blurb: "Attendance, homework, results, fee receipts and leave for both children.",
  },
  STUDENT: {
    email: "student@alnoor.edu.pk",
    title: "Student",
    person: "Ayesha Rehman · Class 6-A",
    blurb: "Timetable, homework, results and the school calendar.",
  },
};

export const DEMO_DISABLED_MESSAGE =
  "This is switched off in the demo so the demo stays the same for everyone. It works normally in your own school's portal.";
