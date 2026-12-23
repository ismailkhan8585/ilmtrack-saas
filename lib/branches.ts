import { Prisma, UserRole } from "@prisma/client";

/** Shape used by the branch manager: counts plus the branch's admin accounts. */
export const branchListInclude = {
  _count: {
    select: {
      students: { where: { status: "ACTIVE" } },
      teachers: true,
      classes: true,
    },
  },
  users: {
    where: { role: UserRole.BRANCH_ADMIN },
    select: { id: true, name: true, email: true },
  },
} satisfies Prisma.BranchInclude;

export type BranchWithStats = Prisma.BranchGetPayload<{ include: typeof branchListInclude }>;
