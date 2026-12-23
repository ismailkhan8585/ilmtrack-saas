import { cookies } from "next/headers";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/**
 * Branch scoping.
 *
 * Every request runs inside a "scope": the institution (schoolId) plus the
 * active branch. Branch-bound users (branch admin, teacher, student) are
 * always locked to their own branch. The owner picks a branch from the top
 * bar — stored in a cookie — or works across "All branches" (branchId null).
 */

export const BRANCH_COOKIE = "ilm_branch";
export const ALL_BRANCHES = "all";

export const ADMIN_ROLES: UserRole[] = [UserRole.OWNER, UserRole.BRANCH_ADMIN];

export type ScopeUser = {
  id: string;
  role: UserRole;
  schoolId: string | null;
  branchId: string | null;
};

export type Scope = {
  userId: string;
  role: UserRole;
  schoolId: string;
  /** Active branch. `null` means all branches (owner) or a parent account. */
  branchId: string | null;
  isOwner: boolean;
};

/** Roles that must always be pinned to a single branch. */
const BRANCH_BOUND_ROLES: UserRole[] = [
  UserRole.BRANCH_ADMIN,
  UserRole.TEACHER,
  UserRole.STUDENT,
];

export async function resolveScope(user: ScopeUser): Promise<Scope | null> {
  if (!user.schoolId) return null;

  const isOwner = user.role === UserRole.OWNER;
  let branchId: string | null = null;

  if (isOwner) {
    const store = await cookies();
    const selected = store.get(BRANCH_COOKIE)?.value;
    if (selected && selected !== ALL_BRANCHES) {
      const branch = await prisma.branch.findFirst({
        where: { id: selected, schoolId: user.schoolId },
        select: { id: true },
      });
      branchId = branch?.id ?? null;
    }
  } else if (BRANCH_BOUND_ROLES.includes(user.role)) {
    // A branch-bound account without a branch is misconfigured: never let it
    // fall through to institution-wide access.
    if (!user.branchId) return null;
    branchId = user.branchId;
  }

  return {
    userId: user.id,
    role: user.role,
    schoolId: user.schoolId,
    branchId,
    isOwner,
  };
}

/** Prisma `where` fragment restricting a query to the active scope. */
export function scopeWhere(scope: Scope): { schoolId: string; branchId?: string } {
  return scope.branchId
    ? { schoolId: scope.schoolId, branchId: scope.branchId }
    : { schoolId: scope.schoolId };
}

export const BRANCH_REQUIRED_MESSAGE =
  "Choose a branch from the switcher in the top bar to make changes.";

/**
 * Which student records a user may open:
 *   parent  → only their own children (any branch)
 *   student → only themselves
 *   staff   → students inside the active branch scope
 */
export function studentAccessWhere(scope: Scope, studentId?: string) {
  const base = { schoolId: scope.schoolId, ...(studentId ? { id: studentId } : {}) };
  if (scope.role === UserRole.PARENT) return { ...base, parentId: scope.userId };
  if (scope.role === UserRole.STUDENT) return { ...base, userId: scope.userId };
  return { ...base, ...(scope.branchId ? { branchId: scope.branchId } : {}) };
}

export async function canAccessStudent(scope: Scope, studentId: string): Promise<boolean> {
  const found = await prisma.student.findFirst({
    where: studentAccessWhere(scope, studentId),
    select: { id: true },
  });
  return Boolean(found);
}
