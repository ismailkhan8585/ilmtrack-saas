import bcrypt from "bcryptjs";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { UserRole } from "@prisma/client";
import { authConfig } from "@/auth.config";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validations";
import { logger } from "@/lib/logger";
import { DEMO_ACCOUNTS, isDemoMode, type DemoRole } from "@/lib/demo";

export { getDashboardPath, roleDashboardPaths } from "@/lib/routes";

const SALT_ROUNDS = 12;
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      role: UserRole;
      schoolId: string | null;
      branchId: string | null;
      photo: string | null;
    };
  }

  interface User {
    role: UserRole;
    schoolId: string | null;
    branchId: string | null;
    photo: string | null;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    role: UserRole;
    schoolId: string | null;
    branchId: string | null;
    photo: string | null;
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET,
  providers: [
    Credentials({
      id: "credentials",
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) {
          logger.warn("Login validation failed", {
            issues: parsed.error.flatten(),
          });
          return null;
        }

        const email = parsed.data.email.trim().toLowerCase();
        const { password } = parsed.data;

        try {
          const user = await prisma.user.findUnique({ where: { email } });

          if (!user) {
            await prisma.loginAttempt.create({
              data: { email, ip: "unknown", success: false },
            }).catch(() => undefined);
            return null;
          }

          if (!user.isActive) {
            logger.warn("Login attempt on deactivated account", { email });
            return null;
          }

          if (user.lockedUntil && user.lockedUntil > new Date()) {
            logger.warn("Login attempt on locked account", { email });
            return null;
          }

          const valid = await verifyPassword(password, user.password);

          await prisma.loginAttempt.create({
            data: { email, ip: "unknown", success: valid, userId: user.id },
          }).catch(() => undefined);

          if (!valid) {
            const failed = user.failedLogins + 1;
            await prisma.user.update({
              where: { id: user.id },
              data: {
                failedLogins: failed,
                lockedUntil:
                  failed >= MAX_FAILED_ATTEMPTS
                    ? new Date(Date.now() + LOCK_DURATION_MS)
                    : user.lockedUntil,
              },
            });
            return null;
          }

          await prisma.user.update({
            where: { id: user.id },
            data: { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() },
          });

          return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            schoolId: user.schoolId,
            branchId: user.branchId,
            photo: user.photo,
          };
        } catch (error) {
          logger.error("Login authorize database error", {
            error: error instanceof Error ? error.message : String(error),
          });
          return null;
        }
      },
    }),
    // Public demo only: one click signs in as a seeded account. No password,
    // so visitors can't lock the shared accounts with wrong guesses.
    Credentials({
      id: "demo",
      name: "demo",
      credentials: { role: { label: "Role", type: "text" } },
      async authorize(credentials) {
        if (!isDemoMode()) return null;
        const role = String(credentials?.role ?? "") as DemoRole;
        const account = DEMO_ACCOUNTS[role];
        if (!account) return null;
        const user = await prisma.user.findUnique({ where: { email: account.email } });
        if (!user || !user.isActive) return null;
        await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } }).catch(() => undefined);
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          schoolId: user.schoolId,
          branchId: user.branchId,
          photo: user.photo,
        };
      },
    }),
  ],
});
