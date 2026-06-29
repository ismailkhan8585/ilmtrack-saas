# IlmTrack

A school management system for schools, madrassas, and tuition academies in Pakistan. Provides role-based dashboards for managing students, attendance, fees, exams, results, timetables, and notices.

## Tech Stack

- **Framework:** Next.js 16 (App Router) + TypeScript
- **UI:** React 19, Tailwind CSS 4, Radix UI, lucide-react
- **Database:** PostgreSQL with Prisma ORM
- **Auth:** Auth.js (NextAuth v5) — credentials provider with bcrypt
- **Forms:** React Hook Form + Zod
- **PDF:** @react-pdf/renderer (receipts, report cards)
- **Charts/Tables:** Recharts, TanStack Table
- **Uploads:** Cloudinary (optional, falls back to placeholder URL if not configured)

## Roles

| Role | Access |
|---|---|
| **Super Admin** | Registers schools, views platform-level metrics |
| **School Admin** | Full operational control of their assigned school |
| **Teacher** | Marks attendance, enters results, views own timetable |
| **Parent** | Views linked children's fees, results, attendance, notices |
| **Student** | Views own timetable, notices, and results |

All API routes are scoped by `schoolId` and enforce role checks via `requireAuth`. Route-level protection is handled in `proxy.ts`.

## Core Features

- Student, teacher, class, and subject management
- Attendance marking with bulk upsert
- Fee structure setup, monthly fee generation, collection, ledger, defaulters, and PDF receipts
- Exam creation, marks entry with auto-calculated grades, and PDF report cards
- Timetable management
- School-wide notices with optional role targeting
- Fee and attendance reporting dashboards
- Audit logging for sensitive actions (student CRUD, attendance, results, fee collection)
- Login attempt tracking with account lockout after 5 failed attempts

## Getting Started

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Fill in DATABASE_URL, NEXTAUTH_SECRET, NEXTAUTH_URL

# Generate Prisma client and push schema
npm run db:generate
npm run db:push

# (Optional) Seed demo data
npm run db:seed

# Run the dev server
npm run dev
```

## Environment Variables



## Project Structure

```
app/             → Routes, layouts, and API handlers (App Router)
components/      → UI primitives, dashboard shell, domain components
lib/             → Auth, Prisma client, validation, PDF, security helpers
prisma/          → Schema and seed script
proxy.ts         → Edge route guard (auth + role-based redirects)
```





