# IlmTrack — School Management SaaS

**Smart School Management for Every Institution**

Pakistan-focused school management platform for schools, madrassas, and tuition academies.

- **Domain:** [ilmtrack.pk](https://ilmtrack.pk)
- **Stack:** Next.js 16, TypeScript, Tailwind CSS, Prisma, PostgreSQL, NextAuth.js

## Features

- Role-based dashboards (Super Admin, School Admin, Teacher, Parent, Student)
- **Student CRUD** with profile page (fees, attendance, results tabs)
- **TanStack Table** for students (sort, row actions)
- **Fee collection** with student search, fee selection, receipt preview modal
- **PDF fee receipts** and **PDF report cards** (`@react-pdf/renderer`)
- **Results entry** with live grade calculation
- **Classes, exams, notices** management UIs
- **Fee defaulters** report with totals
- Attendance grid with bulk marking
- SEO-optimized landing page with JSON-LD
- Cloudinary upload API (photos, receipts, notices)
- Security headers, rate limiting, audit logs
- JazzCash / EasyPaisa / Twilio stubs

## Quick Start

### 1. Install dependencies

```bash
cd ilmtrack
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Set `DATABASE_URL` to your PostgreSQL connection string (local or [Railway](https://railway.app)).

### 3. Database setup

```bash
npx prisma db push
npx prisma db seed
```

### 4. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## PDF Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/fees/receipt` | POST | Generate fee receipt PDF (body: `studentId`, `feeIds`, `receiptNumber`, `discount`, `paymentMethod`) |
| `/api/results/report-card?studentId=&examId=` | GET | Download report card PDF |

## Demo Accounts (after seed)

| Role         | Email                    | Password     |
|--------------|--------------------------|--------------|
| Super Admin  | superadmin@ilmtrack.pk   | password123  |
| School Admin | admin@demoschool.pk      | password123  |
| Teacher      | teacher@demoschool.pk    | password123  |
| Parent       | parent@demoschool.pk     | password123  |
| Student      | student@demoschool.pk    | password123  |

## Deployment

### Vercel (Frontend)

1. Import the `ilmtrack` folder as a Next.js project
2. Add all environment variables from `.env.example`
3. Set build command: `npm run build`

### Railway (PostgreSQL)

1. Create a PostgreSQL service
2. Copy `DATABASE_URL` to Vercel env vars
3. Run migrations: `npx prisma db push` (CI or one-off)

## Project Structure

```
ilmtrack/
├── app/                    # Next.js App Router
│   ├── (auth)/             # Login, forgot password
│   ├── school-admin/       # School admin modules
│   ├── super-admin/        # Platform admin
│   ├── teacher/ parent/ student/
│   └── api/                # REST API routes
├── components/             # UI, landing, charts, layout
├── lib/                    # Auth, Prisma, utils, validations
├── prisma/                 # Schema + seed
└── styles/                 # Fonts, animations
```

## Scripts

| Command           | Description                |
|-------------------|----------------------------|
| `npm run dev`     | Start dev server           |
| `npm run build`   | Production build           |
| `npm run db:push` | Sync Prisma schema to DB   |
| `npm run db:seed` | Seed demo data             |

## Brand

- Primary: `#1E3A5F`
- Accent: `#F4A829`
- Fonts: Plus Jakarta Sans, Inter, Noto Nastaliq Urdu

Made with ❤️ in Pakistan
