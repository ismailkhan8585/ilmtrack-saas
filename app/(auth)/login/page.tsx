import { Suspense } from "react";
import { createMetadata } from "@/lib/seo";
import { LoginForm } from "./login-form";

export const metadata = createMetadata({
  title: "Sign In",
  description: "Sign in to your IlmTrack school management dashboard.",
  path: "/login",
  noIndex: true,
});

export default function LoginPage() {
  return (
    <div className="flex min-h-screen">
      <div className="hidden flex-1 flex-col justify-center bg-gradient-to-br from-brand-500 to-brand-900 p-12 text-white lg:flex">
        <h1 className="font-display text-4xl font-bold">Welcome to IlmTrack</h1>
        <p className="mt-4 max-w-md text-gray-300">
          Smart School Management for Every Institution — manage your school
          from anywhere.
        </p>
        <p className="mt-8 font-urdu text-lg" dir="rtl">
          علم کی راہ میں — Knowledge leads the way
        </p>
      </div>
      <div className="flex flex-1 items-center justify-center bg-surface-secondary p-6">
        <div className="w-full max-w-md">
          <Suspense fallback={<div className="h-96 skeleton-shimmer rounded-2xl" />}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
