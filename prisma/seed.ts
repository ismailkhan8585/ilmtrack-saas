/**
 * Demo data: one school ("Al-Noor Model School") with three campuses.
 *
 *   npx prisma db push --force-reset && npm run db:seed
 *
 * Every demo login uses the password `password123`. The seed refuses to run
 * if a school already exists, so it never touches real data.
 *
 * Public demo (DEMO_MODE="true"): `npm run demo:reset` wipes all school data
 * and seeds it again. Run it nightly (see .github/workflows/reset-demo.yml).
 */
import { randomUUID } from "node:crypto";
import {
  AttendanceStatus,
  EnquiryStatus,
  FeeStatus,
  PaymentMethod,
  Prisma,
  PrismaClient,
  UserRole,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import { VENDOR } from "../lib/vendor";

const prisma = new PrismaClient();
const PASSWORD = "password123";

// Small deterministic PRNG so every seed run produces the same school.
let state = 20260101;
function rand() {
  state = (state * 1664525 + 1013904223) % 4294967296;
  return state / 4294967296;
}
const pick = <T,>(items: readonly T[]) => items[Math.floor(rand() * items.length)];
const between = (min: number, max: number) => Math.round(min + rand() * (max - min));

function grade(pct: number) {
  if (pct >= 90) return "A+";
  if (pct >= 80) return "A";
  if (pct >= 70) return "B";
  if (pct >= 60) return "C";
  if (pct >= 50) return "D";
  return "F";
}

/** UTC midnight for a local calendar date, matching how the app stores @db.Date. */
function dateOnly(d: Date) {
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
}

const BOYS = ["Ahmed", "Ali", "Hamza", "Usman", "Bilal", "Hassan", "Zain", "Saad", "Ibrahim", "Abdullah", "Haris", "Rayyan", "Fahad", "Taha", "Musa"];
const GIRLS = ["Ayesha", "Fatima", "Zainab", "Maryam", "Hira", "Amna", "Iqra", "Khadija", "Hafsa", "Noor", "Sana", "Alishba", "Eman", "Anaya", "Laiba"];
const SURNAMES = ["Khan", "Malik", "Butt", "Chaudhry", "Qureshi", "Sheikh", "Raza", "Iqbal", "Siddiqui", "Hashmi", "Mirza", "Javed", "Aslam", "Nadeem", "Rana"];
const FATHERS = ["Muhammad Asif", "Tariq Mehmood", "Imran Ali", "Khalid Hussain", "Naveed Akhtar", "Shahid Iqbal", "Kamran Riaz", "Adnan Saleem", "Faisal Nawaz", "Waqas Ahmed"];

const SUBJECTS = ["English", "Urdu", "Mathematics", "Science", "Islamiat", "Computer"] as const;
const CLASSES = ["Class 1", "Class 2", "Class 3", "Class 4", "Class 5", "Class 6", "Class 7", "Class 8"];
const SECTIONS = ["A", "B"];
const STUDENTS_PER_SECTION = 5;
const TEACHERS_PER_BRANCH = 8;
const PERIODS = 6;

// Public contact details shown on the demo website: the software vendor's
// own (see lib/vendor.ts), so visitors who call or email reach you.
const CONTACT_PHONE = VENDOR.phoneDisplay;
const CONTACT_EMAIL = VENDOR.email;

const BRANCHES = [
  {
    name: "Gulberg Campus",
    code: "GLB",
    city: "Lahore",
    address: "45-C Main Boulevard, Gulberg III, Lahore",
    phone: CONTACT_PHONE,
    email: CONTACT_EMAIL,
    principalName: "Mrs. Rubina Shafiq",
    feeBase: 4500,
    adminEmail: "admin.gulberg@alnoor.edu.pk",
    adminName: "Kashif Mahmood",
  },
  {
    name: "DHA Campus",
    code: "DHA",
    city: "Lahore",
    address: "Plot 12, Sector C, DHA Phase 5, Lahore",
    phone: CONTACT_PHONE,
    email: CONTACT_EMAIL,
    principalName: "Dr. Saima Javed",
    feeBase: 6500,
    adminEmail: "admin.dha@alnoor.edu.pk",
    adminName: "Nadia Hassan",
  },
  {
    name: "Faisalabad Campus",
    code: "FSD",
    city: "Faisalabad",
    address: "22 Kohinoor City, Jaranwala Road, Faisalabad",
    phone: CONTACT_PHONE,
    email: CONTACT_EMAIL,
    principalName: "Mr. Arshad Mehmood",
    feeBase: 3500,
    adminEmail: "admin.fsd@alnoor.edu.pk",
    adminName: "Usman Ghani",
  },
];

const TEACHER_NAMES = [
  "Sana Iqbal", "Farhan Akhtar", "Mehwish Raza", "Bilal Siddiqui", "Asma Nadeem", "Omer Farooq", "Rabia Kanwal", "Junaid Aslam",
  "Saba Qamar", "Adeel Butt", "Hina Shahid", "Zeeshan Malik", "Nimra Khalid", "Waleed Anjum", "Tayyaba Noor", "Hamid Raza",
  "Uzma Tariq", "Shoaib Akram", "Mariam Zafar", "Danish Ali", "Kiran Yousaf", "Imtiaz Hussain", "Fozia Bano", "Yasir Nawaz",
];

const SUPPORT_STAFF = [
  { designation: "Principal", department: "Administration", salary: [150, 180] },
  { designation: "Accountant", department: "Accounts", salary: [55, 70] },
  { designation: "Receptionist", department: "Administration", salary: [35, 45] },
  { designation: "Librarian", department: "Academics", salary: [40, 50] },
  { designation: "Driver", department: "Transport", salary: [32, 38] },
  { designation: "Driver", department: "Transport", salary: [32, 38] },
  { designation: "Security Guard", department: "Support", salary: [28, 32] },
  { designation: "Peon", department: "Support", salary: [25, 28] },
] as const;
const STAFF_NAMES = [
  "Ghulam Mustafa", "Shazia Perveen", "Rashid Minhas", "Nasreen Akhtar", "Muhammad Akram", "Allah Ditta", "Sher Khan", "Riaz Ahmed",
  "Saeed Anwar", "Robina Kausar", "Zulfiqar Ali", "Parveen Bibi", "Abdul Ghaffar", "Manzoor Hussain", "Gul Zaman", "Liaqat Ali",
  "Mumtaz Begum", "Javed Iqbal", "Naheed Akhtar", "Bashir Ahmed", "Ghulam Rasool", "Fazal Din", "Noor Muhammad", "Sadiq Ali",
];
const BOOKS = [
  ["Pakistan: A Personal History", "Imran Khan", "History"],
  ["Peer-e-Kamil", "Umera Ahmed", "Urdu Adab"],
  ["Raja Gidh", "Bano Qudsia", "Urdu Adab"],
  ["The Reluctant Fundamentalist", "Mohsin Hamid", "Fiction"],
  ["Charlie and the Chocolate Factory", "Roald Dahl", "Children"],
  ["Matilda", "Roald Dahl", "Children"],
  ["Harry Potter and the Philosopher's Stone", "J.K. Rowling", "Fiction"],
  ["Seerat-un-Nabi (Abridged)", "Shibli Nomani", "Islamiat"],
  ["Stories of the Prophets", "Ibn Kathir", "Islamiat"],
  ["A Brief History of Time", "Stephen Hawking", "Science"],
  ["Oxford Junior Encyclopedia", "Oxford", "Reference"],
  ["Oxford English–Urdu Dictionary", "Oxford", "Reference"],
  ["Wings of Fire", "A.P.J. Abdul Kalam", "Biography"],
  ["Jinnah of Pakistan", "Stanley Wolpert", "Biography"],
  ["Ali Baba aur Chalees Chor", "Ferozsons", "Children"],
] as const;
const ROUTE_AREAS: Record<string, string[][]> = {
  GLB: [["Model Town", "Faisal Town", "Garden Town"], ["Johar Town", "Wapda Town"], ["Shadman", "Ichra", "Mozang"]],
  DHA: [["DHA Phase 6", "DHA Phase 8"], ["Cavalry Ground", "Askari 10"], ["Bedian Road", "State Life"]],
  FSD: [["Peoples Colony", "D-Ground"], ["Madina Town", "Susan Road"], ["Gulberg FSD", "Civil Lines"]],
};

/** Current Pakistani academic year (April–March) as "2026-27". */
function sessionFor(d: Date) {
  const start = d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1;
  return { start, name: `${start}-${String(start + 1).slice(2)}` };
}

/** Mon–Sat school days going back from `from`. */
function schoolDaysBack(from: Date, count: number) {
  const days: Date[] = [];
  for (let cursor = new Date(from); days.length < count; cursor.setDate(cursor.getDate() - 1)) {
    if (cursor.getDay() !== 0) days.push(dateOnly(cursor));
  }
  return days;
}

const SIBLING_DISCOUNT = 500;

async function main() {
  // `npm run demo:reset`: wipe the demo school and seed it fresh (dates are
  // relative to today, so the demo always looks current). Leads survive.
  if (process.argv.includes("--reset")) {
    if (process.env.DEMO_MODE !== "true") {
      throw new Error('Refusing to reset: DEMO_MODE is not "true". This command deletes every school record.');
    }
    console.log("Resetting demo data…");
    await prisma.$executeRawUnsafe('TRUNCATE TABLE "School" CASCADE');
  }

  const existing = await prisma.school.count();
  if (existing > 0) {
    console.log("A school already exists — skipping seed. Reset with `npx prisma db push --force-reset` first.");
    return;
  }

  const hash = await bcrypt.hash(PASSWORD, 12);
  const now = new Date();

  const school = await prisma.school.create({
    data: {
      name: "Al-Noor Model School",
      tagline: "Knowledge, character and confidence — since 1998",
      address: "Head Office: 45-C Main Boulevard, Gulberg III, Lahore",
      phone: CONTACT_PHONE,
      email: CONTACT_EMAIL,
    },
  });

  await prisma.user.create({
    data: { name: "Muhammad Rizwan", email: "owner@alnoor.edu.pk", password: hash, role: UserRole.OWNER, schoolId: school.id },
  });

  const current = sessionFor(now);
  await prisma.academicSession.create({
    data: {
      name: `${current.start - 1}-${String(current.start).slice(2)}`,
      startDate: new Date(Date.UTC(current.start - 1, 3, 1)),
      endDate: new Date(Date.UTC(current.start, 2, 31)),
      schoolId: school.id,
    },
  });
  const session = await prisma.academicSession.create({
    data: {
      name: current.name,
      startDate: new Date(Date.UTC(current.start, 3, 1)),
      endDate: new Date(Date.UTC(current.start + 1, 2, 31)),
      isCurrent: true,
      schoolId: school.id,
    },
  });
  let staffNameIdx = 0;

  // Shared demo family: two children at two different campuses.
  const parent = await prisma.user.create({
    data: { name: "Abdul Rehman", email: "parent@alnoor.edu.pk", password: hash, role: UserRole.PARENT, schoolId: school.id },
  });

  let admissionSeq = 1;
  let teacherNameIdx = 0;
  const summary: string[] = [];

  for (const [branchIdx, b] of BRANCHES.entries()) {
    const branch = await prisma.branch.create({
      data: {
        name: b.name,
        code: b.code,
        city: b.city,
        address: b.address,
        phone: b.phone,
        email: b.email,
        principalName: b.principalName,
        schoolId: school.id,
      },
    });
    const base = { schoolId: school.id, branchId: branch.id };

    const branchAdmin = await prisma.user.create({
      data: { name: b.adminName, email: b.adminEmail, password: hash, role: UserRole.BRANCH_ADMIN, ...base },
    });

    // Teachers — the first Gulberg teacher is the demo teacher login.
    const teachers = [];
    for (let t = 0; t < TEACHERS_PER_BRANCH; t++) {
      const name = TEACHER_NAMES[teacherNameIdx++ % TEACHER_NAMES.length];
      const email = branchIdx === 0 && t === 0 ? "teacher@alnoor.edu.pk" : `${name.toLowerCase().replace(/[^a-z]+/g, ".")}.${b.code.toLowerCase()}@alnoor.edu.pk`;
      const phone = `03${between(0, 4)}${between(0, 9)} ${between(1000000, 9999999)}`;
      const user = await prisma.user.create({ data: { name, email, phone, password: hash, role: UserRole.TEACHER, ...base } });
      const staff = await prisma.staff.create({
        data: {
          name,
          designation: "Teacher",
          department: "Academics",
          email,
          phone,
          gender: /^(Sana|Mehwish|Asma|Rabia|Saba|Hina|Nimra|Tayyaba|Uzma|Mariam|Kiran|Fozia)/.test(name) ? "Female" : "Male",
          salary: between(45, 95) * 1000,
          joiningDate: new Date(Date.UTC(now.getFullYear() - between(1, 9), between(0, 11), 1)),
          ...base,
        },
      });
      teachers.push(
        await prisma.teacher.create({
          data: {
            userId: user.id,
            staffId: staff.id,
            ...base,
            qualification: pick(["M.Sc", "M.A", "B.Ed", "M.Phil", "BS (Hons)"]),
            subjects: [SUBJECTS[t % SUBJECTS.length]],
          },
        })
      );
    }

    // Support staff (no logins): principal, office, library, transport, security.
    const support = [];
    for (const role of SUPPORT_STAFF) {
      const name = role.designation === "Principal" ? b.principalName.replace(/^(Mrs?\.|Dr\.)\s*/, "") : STAFF_NAMES[staffNameIdx++ % STAFF_NAMES.length];
      support.push(
        await prisma.staff.create({
          data: {
            name,
            designation: role.designation,
            department: role.department,
            phone: `03${between(0, 4)}${between(0, 9)} ${between(1000000, 9999999)}`,
            cnic: `3${between(1000, 6999)}-${between(1000000, 9999999)}-${between(1, 9)}`,
            salary: between(role.salary[0], role.salary[1]) * 1000,
            joiningDate: new Date(Date.UTC(now.getFullYear() - between(1, 12), between(0, 11), 1)),
            ...base,
          },
        })
      );
    }
    const drivers = support.filter((s) => s.designation === "Driver");

    // Transport: two vans and three routes per campus.
    const vehicles = await Promise.all(
      drivers.map((d, i) =>
        prisma.vehicle.create({
          data: {
            registrationNo: `${b.code === "FSD" ? "FDA" : "LEB"}-${between(1000, 9999)}`,
            model: i === 0 ? "Toyota Hiace 2019" : "Suzuki Bolan 2021",
            capacity: i === 0 ? 14 : 8,
            driverName: d.name,
            driverPhone: d.phone,
            driverLicense: `LHR-${between(100000, 999999)}`,
            ...base,
          },
        })
      )
    );
    const routes = await Promise.all(
      ROUTE_AREAS[b.code].map((stops, i) =>
        prisma.transportRoute.create({
          data: {
            name: `Route ${i + 1} – ${stops[0]}`,
            stops: stops.join("\n"),
            monthlyFare: (b.code === "DHA" ? 4500 : b.code === "GLB" ? 3500 : 2500) + i * 300,
            vehicleId: vehicles[i % vehicles.length].id,
            ...base,
          },
        })
      )
    );

    // Branch-wide (general) subjects.
    const subjects = await Promise.all(SUBJECTS.map((name) => prisma.subject.create({ data: { name, ...base } })));

    const students: { id: string; classId: string; sectionId: string; level: number; routeFare: number | null; demo: boolean; name: string }[] = [];
    let classTeacher = 0;

    for (const [level, className] of CLASSES.entries()) {
      const cls = await prisma.class.create({ data: { name: className, ...base } });

      await prisma.feeStructure.create({
        data: { classId: cls.id, type: "Tuition", amount: b.feeBase + level * 350, ...base },
      });
      if (level >= 3) {
        await prisma.feeStructure.create({ data: { classId: cls.id, type: "Computer Lab", amount: 500, ...base } });
      }

      for (const sectionName of SECTIONS) {
        const section = await prisma.section.create({
          data: { name: sectionName, classId: cls.id, teacherId: teachers[classTeacher++ % teachers.length].id },
        });

        for (let s = 0; s < STUDENTS_PER_SECTION; s++) {
          const isDemoChild = (branchIdx === 0 && className === "Class 6" && sectionName === "A" && s === 0) ||
            (branchIdx === 1 && className === "Class 3" && sectionName === "B" && s === 0);
          const female = isDemoChild ? branchIdx === 0 : rand() < 0.5;
          const name = isDemoChild
            ? branchIdx === 0 ? "Ayesha Rehman" : "Hamza Rehman"
            : `${pick(female ? GIRLS : BOYS)} ${pick(SURNAMES)}`;

          let userId: string | undefined;
          if (branchIdx === 0 && isDemoChild) {
            const studentUser = await prisma.user.create({
              data: { name, email: "student@alnoor.edu.pk", password: hash, role: UserRole.STUDENT, ...base },
            });
            userId = studentUser.id;
          }

          const route = rand() < 0.25 ? pick(routes) : null;
          const student = await prisma.student.create({
            data: {
              transportRouteId: route?.id,
              pickupStop: route ? pick(route.stops!.split("\n")) : undefined,
              bloodGroup: rand() < 0.7 ? pick(["A+", "B+", "O+", "AB+", "A-", "B-", "O-"]) : undefined,
              religion: "Islam",
              fatherOccupation: rand() < 0.6 ? pick(["Businessman", "Engineer", "Doctor", "Govt. employee", "Banker", "Shopkeeper", "Teacher"]) : undefined,
              medicalNotes: rand() < 0.06 ? pick(["Asthma — carries an inhaler", "Allergic to peanuts", "Mild hearing difficulty; seat in front row"]) : undefined,
              admissionDate: new Date(Date.UTC(now.getFullYear() - between(0, Math.min(level + 1, 6)), 3, between(1, 20))),
              studentId: `ANS-${String(admissionSeq++).padStart(4, "0")}`,
              name,
              fatherName: isDemoChild ? "Abdul Rehman" : pick(FATHERS),
              gender: female ? "Female" : "Male",
              dob: new Date(now.getFullYear() - (6 + level), between(0, 11), between(1, 28)),
              phone: `03${between(0, 4)}${between(0, 9)} ${between(1000000, 9999999)}`,
              address: `${between(1, 250)}-${pick(["A", "B", "C", "D"])}, ${b.city}`,
              classId: cls.id,
              sectionId: section.id,
              parentId: isDemoChild ? parent.id : undefined,
              userId,
              ...base,
            },
          });
          students.push({ id: student.id, classId: cls.id, sectionId: section.id, level, routeFare: route?.monthlyFare ?? null, demo: isDemoChild, name });
        }
      }

      // Weekly timetable: a teacher is never in two classes in the same period.
      const slots = [];
      for (let day = 0; day < 5; day++) {
        for (let period = 1; period <= PERIODS; period++) {
          const teacherIdx = (level + period + day) % teachers.length;
          const startMin = 8 * 60 + (period - 1) * 40 + (period > 3 ? 20 : 0); // 20-min break after P3
          const fmt = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
          slots.push({
            classId: cls.id,
            day,
            period,
            startTime: fmt(startMin),
            endTime: fmt(startMin + 40),
            subjectId: subjects[teacherIdx % subjects.length].id,
            teacherId: teachers[teacherIdx].id,
            ...base,
          });
        }
      }
      await prisma.timetable.createMany({ data: slots });

      // Exams: a completed first term with results, and an upcoming mid-term.
      const firstTerm = await prisma.exam.create({
        data: {
          name: "First Term",
          sessionId: session.id,
          classId: cls.id,
          startDate: new Date(now.getFullYear(), now.getMonth() - 2, 10),
          endDate: new Date(now.getFullYear(), now.getMonth() - 2, 18),
          ...base,
        },
      });
      await prisma.exam.create({
        data: {
          name: "Mid-Term",
          sessionId: session.id,
          classId: cls.id,
          startDate: new Date(now.getFullYear(), now.getMonth() + 1, 12),
          endDate: new Date(now.getFullYear(), now.getMonth() + 1, 20),
          ...base,
        },
      });

      const classStudents = students.filter((s) => s.classId === cls.id);
      await prisma.result.createMany({
        data: classStudents.flatMap((st) => {
          const ability = between(55, 95);
          return subjects.map((subject) => {
            const marks = Math.max(30, Math.min(100, ability + between(-12, 10)));
            return {
              studentId: st.id,
              examId: firstTerm.id,
              subjectId: subject.id,
              marksObtained: marks,
              totalMarks: 100,
              grade: grade(marks),
              ...base,
            };
          });
        }),
      });
    }

    // Fees for the last six months (older months mostly paid). Each paid
    // student-month is one payment with its own numbered receipt.
    const structures = await prisma.feeStructure.findMany({ where: { branchId: branch.id } });
    const fees: Prisma.FeeCreateManyInput[] = [];
    const payments: Prisma.PaymentCreateManyInput[] = [];
    let receiptSeq = 0;
    for (let back = 5; back >= 0; back--) {
      const d = new Date(now.getFullYear(), now.getMonth() - back, 1);
      const payChance = back === 0 ? 0.55 : back === 1 ? 0.8 : 0.94;
      for (const st of students) {
        const lines: { type: string; amount: number }[] = structures
          .filter((x) => x.classId === st.classId)
          .map((x) => ({ type: x.type, amount: x.amount }));
        if (st.routeFare) lines.push({ type: "Transport", amount: st.routeFare });
        // Second child of the demo family gets the sibling discount.
        const tuition = lines.find((l) => l.type === "Tuition");
        if (st.demo && branchIdx === 1 && tuition) tuition.amount -= SIBLING_DISCOUNT;
        if (lines.length === 0) continue;
        const paid = rand() < payChance;
        let paymentId: string | null = null;
        const paidAt = paid ? new Date(d.getFullYear(), d.getMonth(), between(3, 15), between(8, 13), between(0, 59)) : null;
        if (paidAt) {
          paymentId = randomUUID();
          const subtotal = lines.reduce((sum, x) => sum + x.amount, 0);
          receiptSeq++;
          payments.push({
            id: paymentId,
            receiptNumber: `${b.code}-${paidAt.getFullYear()}-${String(receiptSeq).padStart(6, "0")}`,
            studentId: st.id,
            subtotal,
            discount: 0,
            amount: subtotal,
            method: pick([PaymentMethod.CASH, PaymentMethod.CASH, PaymentMethod.CASH, PaymentMethod.JAZZCASH, PaymentMethod.EASYPAISA, PaymentMethod.BANK]),
            paidAt,
            collectedById: branchAdmin.id,
            ...base,
          });
        }
        for (const fs of lines) {
          fees.push({
            studentId: st.id,
            type: fs.type,
            amount: fs.amount,
            month: d.getMonth() + 1,
            year: d.getFullYear(),
            status: paid ? FeeStatus.PAID : FeeStatus.UNPAID,
            paidAt,
            paymentId,
            ...base,
          });
        }
      }
    }
    // Receipts are numbered in the order they were paid.
    payments.sort((x, y) => +new Date(x.paidAt!) - +new Date(y.paidAt!));
    payments.forEach((p, i) => {
      p.receiptNumber = `${b.code}-${new Date(p.paidAt!).getFullYear()}-${String(i + 1).padStart(6, "0")}`;
    });
    await prisma.payment.createMany({ data: payments });
    await prisma.fee.createMany({ data: fees });
    await prisma.branch.update({ where: { id: branch.id }, data: { receiptSeq } });

    // Attendance for the last 20 school days (Mon–Fri).
    const days: Date[] = [];
    for (let cursor = new Date(now); days.length < 20; cursor.setDate(cursor.getDate() - 1)) {
      const dow = cursor.getDay();
      if (dow !== 0 && dow !== 6) days.push(dateOnly(cursor));
    }
    const attendance = [];
    for (const day of days) {
      for (const st of students) {
        const r = rand();
        const status =
          r < 0.88 ? AttendanceStatus.PRESENT : r < 0.93 ? AttendanceStatus.LATE : r < 0.98 ? AttendanceStatus.ABSENT : AttendanceStatus.LEAVE;
        attendance.push({ studentId: st.id, date: day, status, ...base });
      }
    }
    await prisma.attendance.createMany({ data: attendance });

    // Sibling concession for the demo family's second child.
    const sibling = students.find((st) => st.demo && branchIdx === 1);
    if (sibling) {
      await prisma.feeConcession.create({
        data: { studentId: sibling.id, feeType: "Tuition", amount: SIBLING_DISCOUNT, reason: "Sibling discount", ...base },
      });
    }

    // Staff attendance for the same school days, and three months of paid salaries.
    const allStaff = await prisma.staff.findMany({ where: { branchId: branch.id }, select: { id: true, salary: true } });
    await prisma.staffAttendance.createMany({
      data: schoolDaysBack(now, 20).flatMap((date) =>
        allStaff.map((member) => {
          const r = rand();
          const status = r < 0.92 ? AttendanceStatus.PRESENT : r < 0.96 ? AttendanceStatus.LATE : r < 0.985 ? AttendanceStatus.LEAVE : AttendanceStatus.ABSENT;
          const late = status === AttendanceStatus.LATE;
          return {
            staffId: member.id,
            date,
            status,
            checkIn: status === AttendanceStatus.PRESENT || late ? `0${late ? 8 : 7}:${String(late ? between(20, 45) : between(35, 59)).padStart(2, "0")}` : null,
            checkOut: status === AttendanceStatus.PRESENT || late ? `14:${String(between(0, 30)).padStart(2, "0")}` : null,
            ...base,
          };
        })
      ),
    });
    const salarySlips: Prisma.SalarySlipCreateManyInput[] = [];
    for (let back = 3; back >= 1; back--) {
      const d = new Date(now.getFullYear(), now.getMonth() - back, 1);
      for (const member of allStaff) {
        const bonus = back === 1 && rand() < 0.15 ? 5000 : 0;
        salarySlips.push({
          staffId: member.id,
          month: d.getMonth() + 1,
          year: d.getFullYear(),
          basic: member.salary,
          allowances: bonus,
          deductions: 0,
          netPay: member.salary + bonus,
          status: "PAID",
          paidAt: new Date(d.getFullYear(), d.getMonth() + 1, between(1, 5)),
          method: PaymentMethod.BANK,
          note: bonus ? "Performance bonus" : null,
          ...base,
        });
      }
    }
    await prisma.salarySlip.createMany({ data: salarySlips });

    // Day-to-day accounts for the last six months.
    const entries: Prisma.FinanceEntryCreateManyInput[] = [];
    const scale = b.code === "DHA" ? 1.4 : b.code === "FSD" ? 0.7 : 1;
    for (let back = 5; back >= 0; back--) {
      const m = new Date(now.getFullYear(), now.getMonth() - back, 1);
      const on = (day: number) => new Date(Date.UTC(m.getFullYear(), m.getMonth(), Math.min(day, back === 0 ? now.getDate() : 28)));
      const month = m.toLocaleString("en", { month: "long" });
      entries.push(
        { type: "EXPENSE", category: "Utilities", title: `Electricity bill, ${month}`, amount: Math.round(between(55, 95) * 1000 * scale), date: on(8), method: PaymentMethod.BANK, party: "LESCO", ...base },
        { type: "EXPENSE", category: "Utilities", title: `Gas & water, ${month}`, amount: Math.round(between(6, 12) * 1000 * scale), date: on(10), method: PaymentMethod.BANK, party: "SNGPL / WASA", ...base },
        { type: "EXPENSE", category: "Rent", title: `Building rent, ${month}`, amount: Math.round(250000 * scale), date: on(1), method: PaymentMethod.BANK, party: "Landlord", ...base },
        { type: "EXPENSE", category: "Transport & fuel", title: `Van fuel, ${month}`, amount: Math.round(between(40, 60) * 1000 * scale), date: on(15), method: PaymentMethod.CASH, party: "PSO", ...base },
        { type: "EXPENSE", category: "Stationery", title: "Chalk, markers & copies", amount: between(8, 20) * 1000, date: on(between(3, 20)), method: PaymentMethod.CASH, party: "Urdu Bazaar", ...base },
        { type: "EXPENSE", category: "Maintenance", title: pick(["AC servicing", "Plumbing repairs", "Generator service", "Classroom painting"]), amount: between(10, 45) * 1000, date: on(between(5, 25)), method: PaymentMethod.CASH, ...base },
        { type: "INCOME", category: "Canteen", title: `Canteen rent, ${month}`, amount: Math.round(35000 * scale), date: on(5), method: PaymentMethod.CASH, party: "Canteen contractor", ...base },
        { type: "INCOME", category: "Uniform & books", title: "Uniform & book sales", amount: between(15, 60) * 1000, date: on(between(2, 25)), method: PaymentMethod.CASH, ...base }
      );
    }
    entries.push({ type: "INCOME", category: "Donation", title: "Alumni donation for library", amount: 100000, date: dateOnly(new Date(now.getFullYear(), now.getMonth() - 2, 14)), method: PaymentMethod.BANK, party: "Alumni Association", ...base });
    await prisma.financeEntry.createMany({ data: entries });

    // Admission enquiries in every stage of the pipeline.
    const statuses = [EnquiryStatus.NEW, EnquiryStatus.NEW, EnquiryStatus.CONTACTED, EnquiryStatus.TEST_SCHEDULED, EnquiryStatus.ADMITTED, EnquiryStatus.NOT_INTERESTED];
    await prisma.admissionEnquiry.createMany({
      data: Array.from({ length: 9 }, (_, i) => {
        const female = rand() < 0.5;
        const created = new Date(now.getTime() - between(0, 25) * 86_400_000);
        return {
          studentName: `${pick(female ? GIRLS : BOYS)} ${pick(SURNAMES)}`,
          fatherName: pick(FATHERS),
          phone: `03${between(0, 4)}${between(0, 9)} ${between(1000000, 9999999)}`,
          classApplied: pick(["Playgroup", "Nursery", "Prep", ...CLASSES]),
          source: pick(["Website", "Walk-in", "Phone", "Referral", "Social media"]),
          status: statuses[i % statuses.length],
          followUpDate: i % 3 === 0 ? dateOnly(new Date(now.getTime() + between(-2, 5) * 86_400_000)) : null,
          previousSchool: rand() < 0.5 ? pick(["Beaconhouse", "The City School", "Allied School", "Dar-e-Arqam"]) : null,
          createdAt: created,
          ...base,
        };
      }),
    });

    // Homework diary for the last week.
    const homework: Prisma.HomeworkCreateManyInput[] = [];
    const classRows = await prisma.class.findMany({ where: { branchId: branch.id }, select: { id: true } });
    for (const day of schoolDaysBack(now, 6)) {
      for (const c of classRows) {
        for (const subject of [subjects[day.getUTCDate() % subjects.length], subjects[(day.getUTCDate() + 2) % subjects.length]]) {
          const due = new Date(day.getTime() + 86_400_000 * (day.getUTCDay() === 6 ? 2 : 1));
          homework.push({
            classId: c.id,
            subjectId: subject.id,
            teacherId: teachers[(day.getUTCDate() + subjects.indexOf(subject)) % teachers.length].id,
            title: pick([
              `${subject.name}: complete exercise ${between(1, 9)}.${between(1, 5)}`,
              `${subject.name}: learn the new words for a quiz`,
              `${subject.name}: revise today's lesson and solve the worksheet`,
              `${subject.name}: write a short paragraph in your notebook`,
            ]),
            details: rand() < 0.4 ? "Neat handwriting please. Parents, kindly sign the diary." : null,
            assignedOn: day,
            dueDate: due,
            ...base,
          });
        }
      }
    }
    await prisma.homework.createMany({ data: homework });

    // Library: catalogue and a few books out on loan (one overdue).
    const books = [];
    for (const [title, author, category] of BOOKS) {
      const copies = between(1, 4);
      books.push(
        await prisma.book.create({
          data: { title, author, category, copies, available: copies, shelf: `${category[0]}-${between(1, 6)}`, ...base },
        })
      );
    }
    for (let i = 0; i < 6; i++) {
      const book = books[i * 2];
      const borrower = students[between(0, students.length - 1)];
      const issuedAt = dateOnly(new Date(now.getTime() - between(3, 20) * 86_400_000));
      await prisma.bookIssue.create({
        data: { bookId: book.id, studentId: borrower.id, issuedAt, dueDate: new Date(issuedAt.getTime() + 14 * 86_400_000), ...base },
      });
      await prisma.book.update({ where: { id: book.id }, data: { available: { decrement: 1 } } });
    }

    // Discipline, certificates and leave.
    for (let i = 0; i < 5; i++) {
      const st = pick(students);
      const merit = i < 3;
      await prisma.disciplineRecord.create({
        data: {
          studentId: st.id,
          date: dateOnly(new Date(now.getTime() - between(1, 40) * 86_400_000)),
          type: merit ? "MERIT" : "INCIDENT",
          title: merit
            ? pick(["First position in inter-class quiz", "Best handwriting award", "Helped organise sports day", "Perfect attendance this term"])
            : pick(["Late to school three days in a row", "Homework not done repeatedly", "Uniform not as per code"]),
          actionTaken: merit ? null : "Parents informed through diary",
          ...base,
        },
      });
    }
    await prisma.certificate.create({
      data: { serialNumber: `${b.code}-BC-0001`, studentId: students[3].id, type: "BONAFIDE", remarks: "Issued for passport application.", ...base },
    });
    await prisma.branch.update({ where: { id: branch.id }, data: { certificateSeq: 1 } });

    const pendingStudent = students[between(0, students.length - 1)];
    await prisma.leaveRequest.createMany({
      data: [
        {
          studentId: pendingStudent.id,
          fromDate: dateOnly(new Date(now.getTime() + 86_400_000)),
          toDate: dateOnly(new Date(now.getTime() + 2 * 86_400_000)),
          reason: "Family wedding in Sialkot",
          ...base,
        },
        {
          staffId: teachers[1].staffId!,
          fromDate: dateOnly(new Date(now.getTime() + 3 * 86_400_000)),
          toDate: dateOnly(new Date(now.getTime() + 3 * 86_400_000)),
          reason: "Medical appointment",
          ...base,
        },
      ],
    });

    // Front desk and stores.
    await prisma.visitor.createMany({
      data: [
        { name: pick(FATHERS), phone: "0300 1112233", purpose: "Parent meeting", personToMeet: "Class teacher", checkIn: new Date(new Date().setHours(9, 15, 0, 0)), checkOut: new Date(new Date().setHours(9, 40, 0, 0)), ...base },
        { name: pick(FATHERS), phone: "0321 4455667", purpose: "Admission enquiry", personToMeet: "Admissions office", checkIn: new Date(new Date().setHours(10, 5, 0, 0)), ...base },
        { name: "Hafeez Stationers", purpose: "Vendor / delivery", personToMeet: "Accountant", checkIn: new Date(new Date().setHours(11, 30, 0, 0)), ...base },
      ],
    });
    await prisma.inventoryItem.createMany({
      data: [
        { name: "Student desks", category: "Furniture", quantity: 340, unit: "pcs", minQuantity: 20, unitCost: 6500, location: "Classrooms", ...base },
        { name: "Whiteboard markers", category: "Stationery", quantity: 18, unit: "boxes", minQuantity: 20, unitCost: 900, location: "Store room", ...base },
        { name: "A4 paper", category: "Stationery", quantity: 45, unit: "reams", minQuantity: 15, unitCost: 1400, location: "Store room", ...base },
        { name: "Desktop computers", category: "IT equipment", quantity: 25, unit: "pcs", minQuantity: 0, unitCost: 85000, location: "Computer lab", ...base },
        { name: "Multimedia projectors", category: "IT equipment", quantity: 6, unit: "pcs", minQuantity: 0, unitCost: 120000, location: "Classrooms", ...base },
        { name: "Footballs", category: "Sports", quantity: 4, unit: "pcs", minQuantity: 5, unitCost: 2500, location: "Sports room", ...base },
        { name: "Microscopes", category: "Lab equipment", quantity: 10, unit: "pcs", minQuantity: 0, unitCost: 18000, location: "Science lab", ...base },
        { name: "School ties", category: "Uniform", quantity: 120, unit: "pcs", minQuantity: 40, unitCost: 350, location: "Office", ...base },
      ],
    });

    await prisma.notice.create({
      data: {
        title: `${b.name}: Parent-teacher meeting`,
        body: `Dear parents, the PTM for all classes at ${b.name} will be held this Saturday from 9:00 am to 12:30 pm. Report cards for the first term will be discussed.`,
        ...base,
      },
    });

    summary.push(`${b.name}: ${students.length} students, ${teachers.length} teachers, ${CLASSES.length} classes`);
  }

  const y = now.getFullYear();
  const inYear = (m: number, d: number) => {
    // Next occurrence of this date (this year, or next if already past by > 30 days).
    const date = new Date(Date.UTC(y, m - 1, d));
    return date.getTime() < now.getTime() - 30 * 86_400_000 ? new Date(Date.UTC(y + 1, m - 1, d)) : date;
  };
  const span = (start: Date, days: number) => ({ startDate: start, endDate: new Date(start.getTime() + (days - 1) * 86_400_000) });
  await prisma.event.createMany({
    data: [
      { title: "Winter vacation", type: "HOLIDAY", ...span(inYear(12, 22), 10), description: "All campuses closed. Classes resume on 1 January.", schoolId: school.id },
      { title: "Quaid-e-Azam Day", type: "HOLIDAY", ...span(inYear(12, 25), 1), schoolId: school.id },
      { title: "Kashmir Solidarity Day", type: "HOLIDAY", ...span(inYear(2, 5), 1), schoolId: school.id },
      { title: "Pakistan Day", type: "HOLIDAY", ...span(inYear(3, 23), 1), schoolId: school.id },
      { title: "Annual Sports Day", type: "EVENT", ...span(inYear(1, 24), 1), description: "Inter-campus sports at the Gulberg grounds. Parents welcome from 9 am.", schoolId: school.id },
      { title: "Mid-Term examinations", type: "EXAM", ...span(dateOnly(new Date(now.getFullYear(), now.getMonth() + 1, 12)), 9), schoolId: school.id },
      { title: "Science Exhibition", type: "EVENT", ...span(inYear(2, 14), 1), description: "Classes 5–8 present their projects.", schoolId: school.id },
    ],
  });
  const firstBranch = await prisma.branch.findFirst({ where: { schoolId: school.id, code: "GLB" }, select: { id: true } });
  await prisma.event.create({
    data: { title: "Parent-teacher meeting", type: "MEETING", ...span(dateOnly(new Date(now.getTime() + 4 * 86_400_000)), 1), description: "First-term report cards.", schoolId: school.id, branchId: firstBranch!.id },
  });

  await prisma.notice.createMany({
    data: [
      {
        title: "Winter vacation schedule",
        body: "All campuses will remain closed for winter vacation from 22 December to 31 December. Classes resume on 1 January. Wishing all our families a restful break!",
        schoolId: school.id,
      },
      {
        title: "Annual sports day",
        body: "Our inter-campus annual sports day will be held at the Gulberg Campus grounds next month. Students may register with their class teachers.",
        schoolId: school.id,
      },
      {
        title: "Fee submission reminder",
        body: "Kindly clear this month's dues by the 10th to avoid a late fee. Payments are accepted at every campus by cash, JazzCash, EasyPaisa or bank transfer.",
        targetRole: UserRole.PARENT,
        schoolId: school.id,
      },
      {
        title: "Staff meeting",
        body: "All teaching staff are requested to attend a short meeting on Monday at 1:45 pm in their campus staff room regarding the Mid-Term papers.",
        targetRole: UserRole.TEACHER,
        schoolId: school.id,
      },
    ],
  });

  console.log(`\nSeeded ${school.name}`);
  for (const line of summary) console.log(`  • ${line}`);
  console.log(`\nDemo logins (password: ${PASSWORD})`);
  console.log("  Owner (all campuses)   owner@alnoor.edu.pk");
  for (const b of BRANCHES) console.log(`  Branch admin (${b.code})     ${b.adminEmail}`);
  console.log("  Teacher (Gulberg)      teacher@alnoor.edu.pk");
  console.log("  Parent (2 children)    parent@alnoor.edu.pk");
  console.log("  Student (Gulberg)      student@alnoor.edu.pk\n");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
