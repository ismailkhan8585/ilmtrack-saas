import { unstable_noStore as noStore } from "next/cache";
import { redirect } from "next/navigation";
import type { Session } from "next-auth";
import { UserRole } from "@prisma/client";
import { auth } from "@/lib/auth";
import { logger } from "@/lib/logger";

/**
 * Opt out of static caching for server data reads (Next.js 15 App Router).
 */
export function markDataRequestDynamic(): void {
  noStore();
}

export function getSchoolIdFromSession(session: Session | null): string {
  if (!session?.user?.schoolId) {
    throw new Error(
      "Your account is not linked to a school. Contact your administrator."
    );
  }
  return session.user.schoolId;
}

export async function runSchoolQuery<T>(
  label: string,
  schoolId: string,
  query: () => Promise<T>
): Promise<T> {
  markDataRequestDynamic();
  try {
    return await query();
  } catch (error) {
    logger.error(`Database query failed: ${label}`, {
      schoolId,
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
}

/** Server pages: authenticated school-scoped session with guaranteed schoolId. */
export async function requireSchoolSession(): Promise<
  Session & { user: { schoolId: string; role: UserRole } }
> {
  markDataRequestDynamic();
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  const schoolId = session.user.schoolId;
  if (!schoolId) {
    throw new Error(
      "Your account is not linked to a school. Ask a super admin to assign your school."
    );
  }
  return session as Session & { user: { schoolId: string; role: UserRole } };
}
