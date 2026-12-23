import { connection } from "next/server";
import { redirect } from "next/navigation";
import type { Session } from "next-auth";
import { Prisma } from "@prisma/client";
import { auth } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { prisma } from "@/lib/prisma";
import { getDashboardPath, isAdminRole } from "@/lib/routes";
import { resolveScope, type Scope } from "@/lib/scope";

const databaseConnectionMessage =
  "Cannot connect to the configured database. Check that DATABASE_URL points to a running PostgreSQL server, then run the database setup commands.";

function isDatabaseConnectionError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientInitializationError ||
    (error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P1001")
  );
}

/** Opt out of prerendering for server data reads. */
export async function markDataRequestDynamic(): Promise<void> {
  await connection();
}

export async function runSchoolQuery<T>(
  label: string,
  schoolId: string,
  query: () => Promise<T>
): Promise<T> {
  await markDataRequestDynamic();
  try {
    return await query();
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);

    if (isDatabaseConnectionError(error)) {
      logger.warn(`Database connection unavailable: ${label}`, {
        schoolId,
        error: errorMessage,
      });
      throw new Error(databaseConnectionMessage);
    }

    logger.error(`Database query failed: ${label}`, {
      schoolId,
      error: errorMessage,
    });
    throw error;
  }
}

export type PageContext = { session: Session; scope: Scope };

/** Any signed-in portal page: session plus resolved branch scope. */
export async function requirePageScope(): Promise<PageContext> {
  await markDataRequestDynamic();
  const session = await auth();
  if (!session?.user) redirect("/login");

  const scope = await resolveScope(session.user);
  if (!scope) {
    throw new Error(
      "Your account is not linked to a branch. Ask the school owner to assign one, then sign in again."
    );
  }
  return { session, scope };
}

/** Admin portal pages (owner + branch admins). */
export async function requireAdminScope(): Promise<PageContext> {
  const ctx = await requirePageScope();
  if (!isAdminRole(ctx.session.user.role)) {
    redirect(getDashboardPath(ctx.session.user.role));
  }
  return ctx;
}

/** Owner-only admin pages (branches, institution settings). */
export async function requireOwnerScope(): Promise<PageContext> {
  const ctx = await requireAdminScope();
  if (!ctx.scope.isOwner) redirect("/admin/dashboard");
  return ctx;
}

export async function listBranches(schoolId: string) {
  return prisma.branch.findMany({
    where: { schoolId },
    orderBy: [{ isActive: "desc" }, { createdAt: "asc" }],
    select: { id: true, name: true, code: true, city: true, isActive: true },
  });
}

export type BranchOption = Awaited<ReturnType<typeof listBranches>>[number];
