import { PrismaClient, UserRole, SchoolPlan, FeeStatus, AttendanceStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("password123", 12);

  await prisma.user.upsert({
    where: { email: "superadmin@ilmtrack.pk" },
    update: {},
    create: {
      name: "Super Admin",
      email: "superadmin@ilmtrack.pk",
      password,
      role: UserRole.SUPER_ADMIN,
    },
  });

  const schools = await Promise.all([
    prisma.school.upsert({
      where: { id: "demo-school-1" },
      update: {},
      create: {
        id: "demo-school-1",
        name: "Al-Noor Model School",
        address: "Gulberg, Lahore",
        phone: "+92-42-1234567",
        email: "info@alnoor.edu.pk",
        plan: SchoolPlan.STANDARD,
        logo: "https://placehold.co/120x120?text=Al-Noor",
      },
    }),
    prisma.school.upsert({
      where: { id: "demo-school-2" },
      update: {},
      create: {
        id: "demo-school-2",
        name: "Iqra Academy",
        address: "Clifton, Karachi",
        phone: "+92-21-7654321",
        email: "contact@iqra.edu.pk",
        plan: SchoolPlan.PREMIUM,
        logo: "https://placehold.co/120x120?text=Iqra",
      },
    }),
  ]);

  for (const school of schools) {
    const admin = await prisma.user.upsert({
      where: { email: `admin@${school.id}.pk` },
      update: {},
      create: {
        name: `${school.name} Admin`,
        email: school.id === "demo-school-1" ? "admin@demoschool.pk" : `admin@${school.id}.pk`,
        password,
        role: UserRole.SCHOOL_ADMIN,
        schoolId: school.id,
      },
    });

    await prisma.academicYear.upsert({
      where: { id: `${school.id}-year` },
      update: {},
      create: {
        id: `${school.id}-year`,
        name: "2025-2026",
        startDate: new Date("2025-04-01"),
        endDate: new Date("2026-03-31"),
        isCurrent: true,
        schoolId: school.id,
      },
    });

    const classes = [];
    for (let c = 1; c <= 5; c++) {
      const cls = await prisma.class.upsert({
        where: { schoolId_name: { schoolId: school.id, name: `Class ${c}` } },
        update: {},
        create: { name: `Class ${c}`, schoolId: school.id },
      });
      classes.push(cls);

      for (let s = 1; s <= 3; s++) {
        await prisma.section.upsert({
          where: { classId_name: { classId: cls.id, name: `Section ${String.fromCharCode(64 + s)}` } },
          update: {},
          create: { name: `Section ${String.fromCharCode(64 + s)}`, classId: cls.id },
        });
      }
    }

    const subjects = ["Mathematics", "English", "Urdu", "Science", "Islamiat"];
    for (const sub of subjects) {
      await prisma.subject.create({
        data: { name: sub, schoolId: school.id, classId: classes[0].id },
      });
    }

    const teacherEmail =
      school.id === "demo-school-1" ? "teacher@demoschool.pk" : `teacher@${school.id}.pk`;

    const teacherUser = await prisma.user.upsert({
      where: { email: teacherEmail },
      update: {},
      create: {
        name: "Demo Teacher",
        email: teacherEmail,
        password,
        role: UserRole.TEACHER,
        schoolId: school.id,
      },
    });

    const teacherRecord = await prisma.teacher.upsert({
      where: { userId: teacherUser.id },
      update: {},
      create: {
        userId: teacherUser.id,
        schoolId: school.id,
        qualification: "M.Ed",
        subjects: ["Mathematics", "Science"],
        joiningDate: new Date("2023-01-15"),
        salary: 45000,
      },
    });

    for (const cls of classes) {
      await prisma.feeStructure.create({
        data: { classId: cls.id, type: "Tuition", amount: 5000, schoolId: school.id },
      });
      await prisma.feeStructure.create({
        data: { classId: cls.id, type: "Transport", amount: 2000, schoolId: school.id },
      });
    }

    const allSubjects = await prisma.subject.findMany({ where: { schoolId: school.id } });
    if (allSubjects[0] && classes[0]) {
      for (let day = 0; day < 5; day++) {
        await prisma.timetable.create({
          data: {
            classId: classes[0].id,
            day,
            period: 1,
            startTime: "08:00",
            endTime: "08:45",
            subjectId: allSubjects[0].id,
            teacherId: teacherRecord.id,
            schoolId: school.id,
          },
        });
      }
    }

    const parentUser = await prisma.user.upsert({
      where: { email: school.id === "demo-school-1" ? "parent@demoschool.pk" : `parent@${school.id}.pk` },
      update: {},
      create: {
        name: "Demo Parent",
        email: school.id === "demo-school-1" ? "parent@demoschool.pk" : `parent@${school.id}.pk`,
        password,
        role: UserRole.PARENT,
        schoolId: school.id,
      },
    });

    const sections = await prisma.section.findMany({
      where: { class: { schoolId: school.id } },
      take: 3,
    });

    let studentNum = 1;
    let firstStudentId: string | null = null;

    for (const cls of classes.slice(0, 2)) {
      const section = sections[0];
      if (section) {
        await prisma.section.update({
          where: { id: section.id },
          data: { teacherId: teacherRecord.id },
        });
      }
      for (let i = 0; i < 20; i++) {
        const student = await prisma.student.create({
          data: {
            studentId: `STU-${String(studentNum).padStart(4, "0")}`,
            name: `Student ${studentNum}`,
            fatherName: `Father ${studentNum}`,
            schoolId: school.id,
            classId: cls.id,
            sectionId: section?.id,
            gender: i % 2 === 0 ? "Male" : "Female",
            photo: `https://placehold.co/200x200?text=S${studentNum}`,
            parentId: studentNum === 1 ? parentUser.id : undefined,
          },
        });

        if (studentNum === 1) firstStudentId = student.id;

        const now = new Date();
        for (let m = 0; m < 3; m++) {
          const month = now.getMonth() - m;
          const year = now.getFullYear();
          await prisma.fee.create({
            data: {
              studentId: student.id,
              type: "Tuition",
              amount: 5000,
              month: month <= 0 ? month + 12 : month,
              year: month <= 0 ? year - 1 : year,
              status: m === 0 ? FeeStatus.UNPAID : FeeStatus.PAID,
              schoolId: school.id,
              paidAt: m === 0 ? null : new Date(),
            },
          });
        }

        await prisma.attendance.create({
          data: {
            studentId: student.id,
            date: new Date(now.toISOString().split("T")[0]),
            status: i % 5 === 0 ? AttendanceStatus.ABSENT : AttendanceStatus.PRESENT,
            markedBy: admin.id,
            schoolId: school.id,
          },
        });

        studentNum++;
      }
    }

    const exam = await prisma.exam.create({
      data: {
        name: "Mid Term 2025",
        classId: classes[0].id,
        startDate: new Date("2025-09-01"),
        endDate: new Date("2025-09-15"),
        schoolId: school.id,
      },
    });

    const schoolSubjects = await prisma.subject.findMany({ where: { schoolId: school.id }, take: 3 });
    const schoolStudents = await prisma.student.findMany({ where: { schoolId: school.id }, take: 5 });

    for (const student of schoolStudents) {
      for (const subject of schoolSubjects) {
        const marks = 60 + Math.floor(Math.random() * 35);
        await prisma.result.create({
          data: {
            studentId: student.id,
            examId: exam.id,
            subjectId: subject.id,
            marksObtained: marks,
            totalMarks: 100,
            grade: marks >= 90 ? "A+" : marks >= 80 ? "A" : "B",
            schoolId: school.id,
          },
        });
      }
    }

    await prisma.notice.create({
      data: {
        title: "Welcome to IlmTrack",
        body: "Your school is now powered by IlmTrack. Explore the dashboard to get started.",
        schoolId: school.id,
      },
    });

    if (firstStudentId && school.id === "demo-school-1") {
      await prisma.user.upsert({
        where: { email: "student@demoschool.pk" },
        update: {},
        create: {
          name: "Student 1",
          email: "student@demoschool.pk",
          password,
          role: UserRole.STUDENT,
          schoolId: school.id,
        },
      }).then(async (studentUser) => {
        await prisma.student.update({
          where: { id: firstStudentId! },
          data: { userId: studentUser.id },
        });
      });
    }
  }

  console.log("Seed completed successfully");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
