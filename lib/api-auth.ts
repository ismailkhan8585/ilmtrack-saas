import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { UserRole } from "@prisma/client";
import { rateLimit, RATE_LIMITS } from "@/lib/rateLimit";

export async function requireAuth(allowedRoles?: UserRole[]) {
  const session = await auth();
  if (!session?.user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  if (allowedRoles && !allowedRoles.includes(session.user.role)) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { session };
}

export function checkRateLimit(
  key: string,
  type: keyof typeof RATE_LIMITS = "api"
): NextResponse | null {
  const { limit, windowMs } = RATE_LIMITS[type];
  const result = rateLimit(key, limit, windowMs);
  if (!result.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }
  return null;
}

export function getSchoolIdFromSession(session: {
  user: { schoolId: string | null; role: UserRole };
}): string | null {
  return session.user.schoolId;
}
