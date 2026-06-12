"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { forgotPasswordSchema, type ForgotPasswordInput } from "@/lib/validations";

export default function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
    mode: "onBlur",
  });

  async function onSubmit(data: ForgotPasswordInput) {
    setFormError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.email.trim().toLowerCase() }),
      });
      if (!res.ok) {
        setFormError("Request failed. Please try again.");
        toast.error("Could not send OTP");
        return;
      }
      toast.success("If an account exists, we've sent a 6-digit OTP to your email.");
    } catch {
      setFormError("Network error. Please try again.");
      toast.error("Could not send OTP");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-secondary p-6">
      <div className="w-full max-w-md rounded-2xl border bg-white p-8 shadow-lg dark:bg-slate-900">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <h1 className="text-center font-display text-2xl font-bold">Reset Password</h1>
        <p className="mt-2 text-center text-sm text-gray-500">
          Enter your email to receive a one-time password
        </p>

        {formError && (
          <p className="mt-4 text-center text-sm text-red-600" role="alert">
            {formError}
          </p>
        )}

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-8 space-y-4"
          noValidate
          aria-label="Forgot password form"
        >
          <div>
            <Label htmlFor="email" required>
              Email
            </Label>
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  className="mt-1.5"
                  error={errors.email?.message}
                  disabled={loading}
                  {...field}
                  value={field.value ?? ""}
                />
              )}
            />
          </div>
          <Button type="submit" className="w-full" loading={loading} disabled={loading}>
            Send OTP
          </Button>
        </form>
        <p className="mt-4 text-center text-sm">
          <Link href="/login" className="text-brand-500 hover:underline">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
