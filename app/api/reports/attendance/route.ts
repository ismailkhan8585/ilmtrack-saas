import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, getSchoolIdFromSession } from "@/lib/api-auth";

export async function GET(req: NextRequest) {
  const { session, error } = await requireAuth([UserRole.SCHOOL_ADMIN]);
  if (error) return error;

  const schoolId = getSchoolIdFromSession(session!);
  if (!schoolId) return NextResponse.json({ error: "No school" }, { status: 400 });

  const days = parseInt(req.nextUrl.searchParams.get("days") ?? "30", 10);
  const from = new Date();
  from.setDate(from.getDate() - days);

  const records = await prisma.attendance.findMany({
    where: { schoolId, date: { gte: from } },
    select: { date: true, status: true },
  });

  const byDate = new Map<string, { present: number; absent: number; leave: number; total: number }>();

  for (const r of records) {
    const key = r.date.toISOString().split("T")[0];
    const entry = byDate.get(key) ?? { present: 0, absent: 0, leave: 0, total: 0 };
    entry.total++;
    if (r.status === "PRESENT" || r.status === "LATE") entry.present++;
    else if (r.status === "ABSENT") entry.absent++;
    else if (r.status === "LEAVE") entry.leave++;
    byDate.set(key, entry);
  }

  const daily = Array.from(byDate.entries())
    .map(([date, stats]) => ({
      date,
      ...stats,
      rate: stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const totals = records.reduce(
    (acc, r) => {
      acc.total++;
      if (r.status === "PRESENT" || r.status === "LATE") acc.present++;
      else if (r.status === "ABSENT") acc.absent++;
      return acc;
    },
    { present: 0, absent: 0, total: 0 }
  );

  return NextResponse.json({
    summary: {
      ...totals,
      rate: totals.total > 0 ? Math.round((totals.present / totals.total) * 100) : 0,
    },
    daily,
  });
}
