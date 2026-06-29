"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const plans = [
  {
    name: "Basic",
    monthly: 2999,
    features: [
      "Up to 200 students",
      "Fee management",
      "Attendance",
      "Email support",
    ],
    popular: false,
  },
  {
    name: "Standard",
    monthly: 5999,
    features: [
      "Up to 500 students",
      "All Basic features",
      "Results & report cards",
      "SMS notifications",
      "Priority support",
    ],
    popular: true,
  },
  {
    name: "Premium",
    monthly: 9999,
    features: [
      "Unlimited students",
      "All Standard features",
      "Multi-branch support",
      "Custom branding",
      "Dedicated account manager",
    ],
    popular: false,
  },
];

export function Pricing() {
  const [yearly, setYearly] = useState(false);

  return (
    <section id="pricing" className="py-24 bg-white dark:bg-gray-950">
      <div className="mx-auto max-w-7xl px-6">

        {/* Heading */}
        <div className="text-center">
          <h2 className="font-bold text-3xl text-gray-900 dark:text-white sm:text-4xl">
            Simple, Transparent Pricing
          </h2>
          <div className="mx-auto mt-3 h-1 w-20 rounded-full bg-amber-400" />
          <p className="mt-4 text-gray-600 dark:text-gray-300">
            No hidden charges. Cancel anytime. 30-day free trial on all plans.
          </p>

          {/* Toggle */}
          <div className="mt-6 inline-flex items-center rounded-full border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 p-1">
            <button
              type="button"
              onClick={() => setYearly(false)}
              className={cn(
                "rounded-full px-5 py-2 text-sm font-medium transition-all duration-200",
                !yearly
                  ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-600 dark:text-gray-300 hover:text-gray-800"
              )}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setYearly(true)}
              className={cn(
                "rounded-full px-5 py-2 text-sm font-medium transition-all duration-200",
                yearly
                  ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-600 dark:text-gray-300 hover:text-gray-800"
              )}
            >
              Yearly{" "}
              <span className="font-semibold text-amber-800 dark:text-amber-300">(20% off)</span>
            </button>
          </div>
        </div>

        {/* Cards */}
        <div className="mt-12 grid gap-8 lg:grid-cols-3 items-start">
          {plans.map((plan) => {
            const price = yearly
              ? Math.round(plan.monthly * 12 * 0.8)
              : plan.monthly;

            return (
              <div key={plan.name} className="relative">

                {/* Most Popular badge */}
                {plan.popular && (
                  <div className="absolute -top-4 left-0 right-0 flex justify-center z-10">
                    <span className="rounded-full bg-amber-400 px-4 py-1 text-xs font-bold text-amber-900 shadow-sm">
                      Most Popular
                    </span>
                  </div>
                )}

                <Card
                  className={cn(
                    "h-full transition-all duration-200",
                    plan.popular
                      ? "border-2 border-blue-900 shadow-xl pt-4"
                      : "border border-gray-200 dark:border-gray-700 hover:shadow-md"
                  )}
                >
                  <CardHeader className="pb-4">
                    {/* Plan name */}
                    <CardTitle className="text-xl font-bold text-gray-900 dark:text-white">
                      {plan.name}
                    </CardTitle>

                    {/* Price */}
                    <div className="mt-3 flex items-baseline gap-1">
                      <span className="text-4xl font-bold text-gray-900 dark:text-white">
                        Rs.{price.toLocaleString()}
                      </span>
                      <span className="text-sm text-gray-600 dark:text-gray-300">
                        /{yearly ? "year" : "month"}
                      </span>
                    </div>

                    {yearly && (
                      <p className="mt-1 text-xs text-green-600 font-medium">
                        Save Rs.{Math.round(plan.monthly * 12 * 0.2).toLocaleString()} per year
                      </p>
                    )}
                  </CardHeader>

                  <CardContent className="pt-0">
                    {/* Divider */}
                    <div className="mb-5 h-px bg-gray-100 dark:bg-gray-800" />

                    {/* Features list */}
                    <ul className="space-y-3 mb-6">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                            <Check className="h-3 w-3 text-green-600 dark:text-green-400" />
                          </span>
                          {f}
                        </li>
                      ))}
                    </ul>

                    {/* CTA Button — using only default shadcn variants */}
                    <Button
                      className={cn(
                        "w-full font-semibold transition-all duration-200",
                        plan.popular
                          ? "bg-blue-900 hover:bg-blue-800 text-white"
                          : "bg-white hover:bg-gray-50 text-gray-900 border border-gray-300 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-white dark:border-gray-600"
                      )}
                      asChild
                    >
                      <Link href="/login">
                        {plan.popular ? "Start Free Trial" : "Get Started"}
                      </Link>
                    </Button>

                    {/* Fine print */}
                    <p className="mt-3 text-center text-xs text-gray-600 dark:text-gray-300">
                      No credit card required
                    </p>
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </div>

        {/* Bottom note */}
        <p className="mt-10 text-center text-sm text-gray-600 dark:text-gray-300">
          All plans include a{" "}
          <span className="font-semibold text-gray-700 dark:text-gray-300">
            30-day free trial
          </span>
          . Setup fee: Rs. 2,000 one-time.
        </p>

      </div>
    </section>
  );
}
