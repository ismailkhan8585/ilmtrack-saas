"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { AlertCircle, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { loginSchema, type LoginInput } from "@/lib/validations";
import { cn } from "@/lib/utils";
import { DemoLogins } from "@/components/demo/demo-logins";
import { LeadDialog } from "@/components/demo/lead-dialog";
import { VENDOR } from "@/lib/vendor";

/** Only allow same-site relative redirects after sign-in. */
function safeCallback(raw: string | null) {
  return raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : "/dashboard";
}

const field =
  "h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-100 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:ring-slate-800";

export function LoginForm({ schoolName, demo = false }: { schoolName: string; demo?: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = safeCallback(searchParams.get("callbackUrl"));
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
    mode: "onBlur",
  });

  async function onSubmit(data: LoginInput) {
    setFormError(null);
    setLoading(true);
    try {
      const result = await signIn("credentials", {
        email: data.email.trim().toLowerCase(),
        password: data.password,
        redirect: false,
      });
      if (!result || result.error || result.ok === false) {
        setFormError("That email and password don't match. Please try again.");
        return;
      }
      router.push(callbackUrl);
      router.refresh();
    } catch {
      setFormError("We couldn't reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="animate-fade-up">
      {demo && (
        <>
          <DemoLogins callbackUrl={callbackUrl} />
          <div className="mt-6 rounded-2xl bg-gold-50 p-4 text-sm text-gold-900 dark:bg-gold-500/10 dark:text-gold-200">
            <p className="font-semibold">Like what you see?</p>
            <p className="mt-0.5 text-xs leading-relaxed opacity-80">Get your own private portal with your school&apos;s name, campuses and data.</p>
            <LeadDialog source="login" className="mt-3" />
            <p className="mt-3 text-xs">
              Or call / WhatsApp{" "}
              <a href={VENDOR.whatsappUrl} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">
                {VENDOR.phoneDisplay}
              </a>{" "}
              ·{" "}
              <a href={`mailto:${VENDOR.email}`} className="font-semibold underline underline-offset-2">
                {VENDOR.email}
              </a>
            </p>
          </div>
          <div className="my-8 flex items-center gap-3 text-xs font-medium uppercase tracking-wider text-slate-400">
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            or sign in with email
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          </div>
        </>
      )}
      <h2 className={cn("font-display font-bold text-slate-900 dark:text-white", demo ? "text-xl" : "text-3xl")}>Welcome back</h2>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Sign in to the {schoolName} portal.</p>

      {formError && (
        <div role="alert" className="mt-6 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate aria-label="Sign in">
        <div>
          <Label htmlFor="email">Email</Label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="you@example.com"
              disabled={loading}
              aria-invalid={!!errors.email}
              className={cn(field, errors.email && "border-red-400")}
              {...register("email")}
            />
          </div>
          {errors.email && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.email.message}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link href="/forgot-password" className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-200">
              Forgot password?
            </Link>
          </div>
          <div className="relative mt-1.5">
            <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              disabled={loading}
              aria-invalid={!!errors.password}
              className={cn(field, "pr-12", errors.password && "border-red-400")}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:text-slate-700 dark:hover:text-slate-200"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.password.message}</p>}
        </div>

        <Button type="submit" size="lg" className="w-full" loading={loading}>
          Sign in
        </Button>
      </form>

      <p className="mt-8 rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-500 dark:bg-slate-900 dark:text-slate-400">
        Parents, students and staff all sign in here — you&apos;ll land on your own dashboard. Don&apos;t have a login yet? Ask your campus office.
      </p>
    </div>
  );
}
