import { VENDOR } from "@/lib/vendor";

/**
 * Marketing copy for the software. One source for the product page, its
 * structured data (Google rich results) and /llms.txt (AI assistants).
 */

export const PRODUCT_TITLE = `School Management Software in Pakistan | ${VENDOR.brand}`;

export const PRODUCT_DESCRIPTION =
  `${VENDOR.brand} is an online school management system for schools, colleges and academies in Pakistan: ` +
  "admissions, fee collection and receipts, student and staff attendance, exams and report cards, " +
  "multi-campus branches, payroll, accounts, and parent, teacher and student portals. Try the free live demo.";

export const PRODUCT_KEYWORDS = [
  "school management software",
  "school management system",
  "school management system Pakistan",
  "school software Pakistan",
  "school ERP",
  "school fee management software",
  "fee collection software for schools",
  "student attendance system",
  "online result and report card system",
  "school portal for parents",
  "multi campus school software",
  "school management software Lahore",
  "school management software Karachi",
  "school management software Islamabad",
  "academy management software",
  "college management system",
  "online school admission system",
];

export const PRODUCT_MODULES: { title: string; text: string }[] = [
  { title: "Admissions & student records", text: "Online admission enquiries, one-click admission, complete student profiles with guardians, medical notes and leaving details." },
  { title: "Fee management & receipts", text: "Monthly fee generation, sibling and other concessions, transport fees, printable receipts, defaulter lists and ledgers." },
  { title: "Attendance", text: "Daily class attendance for students and staff in seconds, with leave requests, approvals and monthly reports." },
  { title: "Exams, results & report cards", text: "Exam schedules, marks entry by teachers, automatic grades and positions, and downloadable PDF report cards." },
  { title: "Multiple campuses (branches)", text: "Run every branch from one account. Owners see all campuses; each campus admin sees only their own." },
  { title: "Parent, student & teacher portals", text: "Parents see attendance, homework, results and fee dues for all their children; teachers manage their own classes." },
  { title: "Homework, timetable & calendar", text: "Daily homework diary, class timetables, events and holidays, and notices for every campus." },
  { title: "Staff, HR & payroll", text: "Staff records, staff attendance, leave, monthly salary slips with automatic absence deductions." },
  { title: "Accounts & finance reports", text: "Income and expense tracking with a profit & loss report per campus, alongside fee collection reports." },
  { title: "Library, transport & inventory", text: "Book issue and return with fines, bus routes and vehicles, stock items and visitor log." },
  { title: "Certificates", text: "School leaving, character and bonafide certificates with serial numbers, printed in one click." },
  { title: "Academic sessions & promotions", text: "Start a new session and promote whole classes at once, with full history kept." },
];

export const PRODUCT_AUDIENCE = [
  "Private schools (Playgroup to Matric / O-Level)",
  "School systems and chains with several campuses",
  "Colleges and higher secondary schools",
  "Academies, tuition centres and madaris",
];

export const PRODUCT_FAQS: { q: string; a: string }[] = [
  {
    q: `What is ${VENDOR.brand}?`,
    a: `${VENDOR.brand} is cloud-based school management software made for schools in Pakistan. It covers admissions, fees, attendance, exams and results, staff and payroll, accounts and parent communication in one place, on any phone or computer.`,
  },
  {
    q: "Can I try it before buying?",
    a: "Yes. The live demo is free and needs no sign-up: open the demo and sign in with one click as a school owner, campus admin, teacher, parent or student.",
  },
  {
    q: "Does it support schools with more than one branch?",
    a: "Yes. Multi-campus schools are a core feature. The owner sees every branch and combined reports, and each branch admin sees only their own campus.",
  },
  {
    q: "Can parents see fees, attendance and results online?",
    a: "Yes. Every parent gets a login to see attendance, homework, results, report cards and fee dues for all their children, even across campuses.",
  },
  {
    q: "Do I need to install anything?",
    a: "No. It runs in the browser on mobiles, tablets and computers. Your data is kept online and backed up, so you never lose records when a computer breaks.",
  },
  {
    q: "How much does it cost?",
    a: `Pricing depends on the number of students and campuses. Contact us on WhatsApp or call ${VENDOR.phoneDisplay} for a quote for your school.`,
  },
  {
    q: "Will you help us move our data and train our staff?",
    a: "Yes. We set up your campuses, classes and fee structure, import your existing student lists and train your office staff and teachers.",
  },
];
