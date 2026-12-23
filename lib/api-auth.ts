import { NextResponse } from "next/server";
import type { Session } from "next-auth";
import { UserRole } from "@prisma/client";
import { auth } from "@/lib/auth";
import { rateLimit, RATE_LIMITS } from "@/lib/rateLimit";
import { BRANCH_REQUIRED_MESSAGE, resolveScope, type Scope } from "@/lib/scope";
import { DEMO_DISABLED_MESSAGE, isDemoMode } from "@/lib/demo";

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

type ScopeResult =
  | { error: NextResponse }
  | { session: Session; scope: Scope };

/**
 * Authenticate, check the role, and resolve the branch scope in one call.
 *
 *   const ctx = await requireScope([UserRole.OWNER, UserRole.BRANCH_ADMIN]);
 *   if ("error" in ctx) return ctx.error;
 */
export async function requireScope(allowedRoles?: UserRole[]): Promise<ScopeResult> {
  const result = await requireAuth(allowedRoles);
  if (!result.session) return { error: result.error! };

  const scope = await resolveScope(result.session.user);
  if (!scope) {
    return {
      error: NextResponse.json(
        { error: "Your account is not linked to a branch. Contact the school office." },
        { status: 403 }
      ),
    };
  }
  return { session: result.session, scope };
}

/**
 * Writes that create branch-owned records need one concrete branch. Returns
 * an error response when the owner is in "All branches" mode.
 */
export function requireBranch(scope: Scope): { branchId: string } | { error: NextResponse } {
  if (!scope.branchId) {
    return {
      error: NextResponse.json(
        { error: BRANCH_REQUIRED_MESSAGE, code: "BRANCH_REQUIRED" },
        { status: 400 }
      ),
    };
  }
  return { branchId: scope.branchId };
}

export function badRequest(error: unknown) {
  return NextResponse.json({ error }, { status: 400 });
}

export function notFound(message = "Not found") {
  return NextResponse.json({ error: message }, { status: 404 });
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

/**
 * In the public demo, refuse actions that cost money, change what every
 * visitor sees (school name, campuses) or upload files. Returns null otherwise.
 */
export function demoBlocked(): NextResponse | null {
  if (!isDemoMode()) return null;
  return NextResponse.json({ error: DEMO_DISABLED_MESSAGE, code: "DEMO_DISABLED" }, { status: 403 });
}
