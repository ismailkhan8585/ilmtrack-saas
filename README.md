# IlmTrack — School Portal (one school, many campuses)

The website and management portal for a single school that runs several campuses (branches). It includes a public website for families, an admin portal for the owner and campus admins, and portals for teachers, parents and students.

## Tech stack

- **Framework:** Next.js 16 (App Router, `proxy.ts`) + TypeScript — requires **Node.js 20.9+**
- **UI:** React 19, Tailwind CSS 4, Radix UI, lucide-react, Recharts
- **Database:** PostgreSQL with Prisma 5
- **Auth:** Auth.js (NextAuth v5), credentials provider with bcrypt
- **Forms / validation:** React Hook Form + Zod 4
- **PDF:** @react-pdf/renderer (fee receipts, report cards)

## Roles and campus scoping

| Role | Campus access | What they do |
|---|---|---|
| **Owner** | All campuses | Everything, plus managing campuses, institution profile and school-wide notices. Uses the campus switcher in the top bar: pick one campus, or **All campuses** for consolidated figures. |
| **Branch admin** | Their own campus | Day-to-day running of one campus: admissions, attendance, fees, exams, timetable, notices. |
| **Teacher** | Their campus | Marks attendance for the sections they lead, enters marks for classes they lead or teach, views their timetable. |
| **Parent** | Their children (any campus) | Attendance calendar, results and report cards, fee history and dues, notices. One login covers all of their children. |
| **Student** | Themselves | Dashboard, attendance, results, fees, timetable, notices. |

How scoping works:

- Every operational record (students, classes, fees, attendance, exams, results, timetable…) carries a `branchId`.
- `lib/scope.ts` resolves the signed-in user's **scope**. Owners pick a campus with the `ilm_branch` cookie (`all` means every campus). Everyone else is pinned to `User.branchId`.
- API routes call `requireScope(roles)` and filter queries with `scopeWhere(scope)`. Creates that need one campus call `requireBranch(scope)`. Class-linked records take their campus from the validated class.
- Admission numbers are unique across the school, so a student keeps the same number when transferred between campuses. The owner transfers a student by changing their campus on the edit form.
- Notices can target all campuses or one campus, and everyone or a single role.

## Data model

`prisma/schema.prisma` is organised around one `School` with many `Branch` (campus) rows. Every operational table carries `schoolId` and `branchId`, so each screen works for one campus or for all of them.

| Area | Models | Notes |
| --- | --- | --- |
| Institution | `School`, `Branch`, `AcademicSession` | One session is marked current; new exams and promotions are recorded against it. |
| People | `User`, `Student`, `Teacher`, `Staff` | `User` is a login. `Staff` is every employee: each teacher links to one (`Teacher.staffId`), and support staff (accountant, driver, guard…) need no login. `User.isActive = false` blocks sign-in. |
| Admissions | `AdmissionEnquiry`, `StudentPromotion` | Website enquiries land as `NEW`; "Admit" pre-fills the admission form and marks the enquiry `ADMITTED`. Promotion history keeps class names as text. |
| Academics | `Class`, `Section`, `Subject`, `Timetable`, `Homework`, `Exam`, `Result` | The database rejects a class or a teacher being booked twice in the same period. |
| Attendance & leave | `Attendance`, `StaffAttendance`, `LeaveRequest` | Approving a leave marks those days as `LEAVE` (students and staff). |
| Student life | `DisciplineRecord`, `Certificate` | Certificates are numbered per campus (`GLB-SLC-0007`) and printed from the stored record. |
| Fees | `FeeStructure`, `FeeConcession`, `Fee`, `Payment` | Billing adds a Transport line for students on a route and takes standing concessions off. A `Payment` settles one or more fees and carries the receipt number. |
| HR & accounts | `SalarySlip`, `FinanceEntry` | Payroll deducts unexcused absences (basic ÷ 30 per day). `FinanceEntry` holds expenses and non-fee income. |
| Campus | `Event`, `Book`, `BookIssue`, `Vehicle`, `TransportRoute`, `InventoryItem`, `Visitor`, `Notice` | Events with no campus apply to all. `Book.available` is kept in step with issues and returns (Rs. 10/day late fine). |
| Audit | `AuditLog`, `LoginAttempt` | Every create, edit, delete and action through the records engine is logged. |

Money is stored in whole rupees (`Int`). Receipt numbers run per campus, e.g. `GLB-2026-000142`, from `Branch.receiptSeq`, and are issued inside the same transaction that marks the fees paid.

### Records engine

Most of the newer screens (enquiries, homework, discipline, certificates, concessions, expenses, income, staff, leave, events, library, transport, visitors, inventory, sessions) are driven by plain definitions in `lib/records/modules.ts`. One definition gives you the table, search, filters, summary tiles, add/edit form, row actions and validation:

- `lib/records/modules.ts`: fields, filters, stats and actions per module (client-safe data)
- `lib/records/server.ts`: validation, campus scoping, module rules (stock counts, serial numbers, leave approval)
- `app/api/records/[module]`: list/create; `[id]`: edit, delete, run an action
- `components/records/records-page.tsx`: a complete page; each `app/admin/<module>/page.tsx` is one line

Workflows that need their own screens: staff attendance, payroll, year-end promotion, fee collection and the Profit & Loss report.

## Main features

- **Owner dashboard** with collection trend, today's attendance, outstanding dues and a campus-by-campus comparison
- **Campus management:** create and edit campuses, optionally with their own branch admin login
- **Admissions & students:** filters, profiles, edit, and transfer between campuses
- **Attendance register:** class/section/date filters, saved days re-open for editing, present/absent/late/leave
- **Classes & sections** with class teachers, **subjects**, **timetable builder** (click a cell to fill it, clash protection)
- **Exams & results:** marks sheet with auto grades, saved marks re-open, PDF report cards
- **Fees:** class fee structures, one-click monthly billing, collection with numbered PDF receipts (reprint any time), ledger, defaulters with WhatsApp reminders
- **Admissions:** website enquiry form, follow-up pipeline, one-click admit
- **Staff & HR:** all staff (teaching and support), staff attendance with time in/out, leave approval, monthly payroll
- **Accounts:** expenses, other income, and a Profit & Loss statement against fees and salaries
- **Student life:** homework diary, discipline and merits, printable certificates, year-end promotion, medical notes
- **Campus:** events & holidays calendar, library with issue/return and fines, transport routes and vehicles, visitor register, inventory
- **Portals:** parents and students see homework and the calendar; parents and teachers apply for leave online
- **Reports:** profit & loss, fees (12-month trend, per-campus collection rate) and attendance (daily rate, lowest-attendance classes)
- **Public website:** campuses, why us, parent portal, admissions, FAQ, all filled in from the database
- Global student search (Ctrl K), notice bell, dark mode, audit log, login lockout after repeated failures

## Getting started

```bash
npm install
cp .env.example .env          # set DATABASE_URL and AUTH_SECRET (run `npx auth secret` or use any random 32+ chars)

npx prisma generate
npx prisma db push            # first setup
npm run db:seed                  # optional demo data (skips if a school already exists)

npm run dev
```

### Upgrading an existing multi-tenant database

The schema changed from multi-school to one school with campuses. Every operational table now needs a `branchId`, and the roles are `OWNER`, `BRANCH_ADMIN`, `TEACHER`, `PARENT` and `STUDENT`. Old data can't be pushed as-is. For a development or demo database, reset it:

```bash
npx prisma db push --force-reset   # ⚠ deletes all data
npm run db:seed
```

For real data, migrate it first: create a `Branch` for the school, set `branchId` on existing rows, map `SCHOOL_ADMIN` to `OWNER`, round fee amounts to whole rupees, and create a `Payment` for each past collection (or leave old paid fees without one; they simply have no receipt to reprint).

### Demo logins (after seeding)

All accounts use the password `password123`.

| Role | Email |
|---|---|
| Owner (all campuses) | `owner@alnoor.edu.pk` |
| Branch admin, Gulberg | `admin.gulberg@alnoor.edu.pk` |
| Branch admin, DHA | `admin.dha@alnoor.edu.pk` |
| Branch admin, Faisalabad | `admin.fsd@alnoor.edu.pk` |
| Teacher (Gulberg, Class 6-A) | `teacher@alnoor.edu.pk` |
| Parent (children at two campuses) | `parent@alnoor.edu.pk` |
| Student (Gulberg) | `student@alnoor.edu.pk` |

## Public demo mode

Set `DEMO_MODE="true"` to turn a deployment into a live product demo that anyone can try without signing up.

- **One-click logins.** The login page shows a card per role (owner, campus admin, teacher, parent, student). Visitors are signed in straight away. Email sign-in still works under the cards.
- **Visitors can really use it.** They can add students, mark attendance, collect fees, enter results and so on. A banner on every page says it's a sample school that resets nightly.
- **Risky actions are blocked.** File uploads, school settings and creating or editing campuses return a polite "disabled in the demo" message.
- **Lead capture.** "Get this for your school" buttons (banner, login page) save requests to the `Lead` table.
  - Download them as CSV from `/api/leads`. The browser asks for a password: use any username and `LEADS_PASSWORD`.
  - Set `LEAD_WEBHOOK_URL` (Slack, Discord, Zapier, Make) to be pinged on each new lead.
- **Nightly reset.** `npm run demo:reset` wipes all school data and seeds it again, with dates relative to today, and keeps leads. It refuses to run unless `DEMO_MODE="true"`.
  - `.github/workflows/reset-demo.yml` runs it every night at 2:00 am PKT.
  - It needs the repository secret `DEMO_DATABASE_URL`.

> ⚠️ Run the demo on its **own database**. Never enable `DEMO_MODE` for a real school: the reset deletes everything.

## Project structure

```
app/(auth)/      → Sign-in and password help
app/admin/       → Owner + branch admin portal
app/teacher|parent|student/ → Role portals
app/api/         → Route handlers (all campus-scoped)
components/      → UI primitives, shell, charts, landing, portal views
lib/scope.ts     → Campus scope resolution and query filters
lib/*.ts         → Auth, Prisma, validation, dashboard/report loaders
prisma/          → Schema and seed
proxy.ts         → Route guard (auth + role-based redirects)
```

## Notes

- Password resets are handled by the campus office. The sign-in page's "Forgot password?" page lists the campus phone numbers.
- Without a reachable database, the public pages still render with neutral defaults.
