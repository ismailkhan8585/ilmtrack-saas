"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Play, School, Users, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/animations/fade-in";

export function Hero() {
  return (
    <section className="relative min-h-screen overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-[#0F172A]">
      <div className="hero-grid absolute inset-0" />
      <div className="absolute inset-0 bg-brand-900/20" aria-hidden />
      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-center gap-12 px-6 py-24 lg:flex-row lg:gap-16">
        <div className="max-w-2xl text-center lg:text-left">
          <FadeIn>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm text-white backdrop-blur-sm">
              🇵🇰 Built for Pakistan
            </span>
          </FadeIn>
          <FadeIn delay={0.1}>
            <h1 className="mt-6 font-display text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-[56px] lg:leading-[64px]">
              Pakistan Ka Sabse Behtar School Management System
            </h1>
          </FadeIn>
          <FadeIn delay={0.2}>
            <p className="mt-6 text-lg text-gray-100 sm:text-xl">
              Smart School Management for Every Institution — fees, attendance,
              results, and reports in one beautiful platform.
            </p>
          </FadeIn>
          <FadeIn delay={0.3}>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center lg:justify-start">
              <Button variant="gold" size="lg" asChild>
                <Link href="/login">Start Free Trial</Link>
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-white/30 bg-transparent text-white hover:bg-white/10"
                asChild
              >
                <Link href="#demo">
                  <Play className="mr-2 h-4 w-4" /> Watch Demo
                </Link>
              </Button>
            </div>
          </FadeIn>
          <FadeIn delay={0.4}>
            <div className="mt-12 flex flex-wrap justify-center gap-8 lg:justify-start">
              {[
                { icon: School, label: "500+ Schools" },
                { icon: Users, label: "50,000+ Students" },
                { icon: Shield, label: "99.9% Uptime" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2 text-gray-100">
                  <Icon className="h-5 w-5 text-gold-500" />
                  <span className="text-sm font-medium">{label}</span>
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="relative w-full max-w-lg"
        >
          <div className="animate-float rounded-2xl border border-white/20 bg-white/10 p-2 shadow-2xl backdrop-blur-sm">
            <div className="aspect-[4/3] rounded-xl bg-gradient-to-br from-surface-secondary to-white p-6">
              <div className="mb-4 flex gap-2">
                <div className="h-3 w-3 rounded-full bg-red-400" />
                <div className="h-3 w-3 rounded-full bg-yellow-400" />
                <div className="h-3 w-3 rounded-full bg-green-400" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-16 rounded-lg bg-brand-500/10" />
                ))}
              </div>
              <div className="mt-4 h-24 rounded-lg bg-brand-500/20" />
              <p className="mt-4 text-center text-xs text-gray-500">
                IlmTrack Dashboard Preview
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
