import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { env } from "@/lib/env";

export type PublicBranch = {
  id: string;
  name: string;
  code: string;
  city: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  principalName: string | null;
  students: number;
};

export type PublicSchool = {
  name: string;
  tagline: string | null;
  logo: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  branches: PublicBranch[];
  totals: { students: number; teachers: number; branches: number };
};

const fallbackName = env.NEXT_PUBLIC_APP_NAME === "IlmTrack" ? "Our School" : env.NEXT_PUBLIC_APP_NAME;

/**
 * The institution and its active campuses, for the public website and the
 * sign-in page. Never throws: if the database is unreachable the site still
 * renders with neutral defaults.
 */
export async function getPublicSchool(): Promise<PublicSchool> {
  try {
    const school = await prisma.school.findFirst({
      orderBy: { createdAt: "asc" },
      include: {
        branches: {
          where: { isActive: true },
          orderBy: { createdAt: "asc" },
          include: { _count: { select: { students: { where: { status: "ACTIVE" } } } } },
        },
      },
    });
    if (!school) throw new Error("No school configured yet");

    const [students, teachers] = await Promise.all([
      prisma.student.count({ where: { schoolId: school.id, status: "ACTIVE" } }),
      prisma.teacher.count({ where: { schoolId: school.id } }),
    ]);

    return {
      name: school.name,
      tagline: school.tagline,
      logo: school.logo,
      address: school.address,
      phone: school.phone,
      email: school.email,
      website: school.website,
      branches: school.branches.map((b) => ({
        id: b.id,
        name: b.name,
        code: b.code,
        city: b.city,
        address: b.address,
        phone: b.phone,
        email: b.email,
        principalName: b.principalName,
        students: b._count.students,
      })),
      totals: { students, teachers, branches: school.branches.length },
    };
  } catch (error) {
    logger.warn("Public school profile unavailable", {
      error: error instanceof Error ? error.message : String(error),
    });
    return {
      name: fallbackName,
      tagline: null,
      logo: null,
      address: null,
      phone: null,
      email: null,
      website: null,
      branches: [],
      totals: { students: 0, teachers: 0, branches: 0 },
    };
  }
}

export async function getSchoolName(schoolId: string | null | undefined): Promise<string> {
  if (!schoolId) return fallbackName;
  const school = await prisma.school.findUnique({ where: { id: schoolId }, select: { name: true } });
  return school?.name ?? fallbackName;
}
