import { Suspense } from "react";
import { createMetadata } from "@/lib/seo";
import { getPublicSchool } from "@/lib/school";
import { isDemoMode } from "@/lib/demo";
import { AuthShell } from "../auth-shell";
import { LoginForm } from "./login-form";

// School & campus details can change; refresh the prerendered page every 10 minutes.
export const revalidate = 600;

export async function generateMetadata() {
  const school = await getPublicSchool();
  return createMetadata({
    title: "Portal sign in",
    siteName: school.name,
    description: `Sign in to the ${school.name} portal for parents, students, teachers and staff.`,
    path: "/login",
    noIndex: true,
  });
}

export default async function LoginPage() {
  const school = await getPublicSchool();
  return (
    <AuthShell school={school}>
      <Suspense fallback={<div className="skeleton-shimmer h-96 rounded-2xl" />}>
        <LoginForm schoolName={school.name} demo={isDemoMode()} />
      </Suspense>
    </AuthShell>
  );
}
