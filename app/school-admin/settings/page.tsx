import { PageWrapper } from "@/components/layout/page-wrapper";
import { PageHeader } from "@/components/layout/page-header";
import { SettingsForm } from "./settings-form";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user.schoolId) redirect("/login");

  const school = await prisma.school.findUnique({
    where: { id: session.user.schoolId },
  });

  if (!school) redirect("/login");

  return (
    <PageWrapper>
      <PageHeader title="Settings" description="School profile and preferences" />
      <SettingsForm school={school} />
    </PageWrapper>
  );
}
