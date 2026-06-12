"use client";

import { motion } from "framer-motion";
import { Wallet, CalendarCheck, FileText, Users, BarChart3, Smartphone } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    icon: Wallet,
    title: "Fee Management",
    description: "Auto-generate monthly fees, collect payments, and print branded receipts.",
    bgColor: "bg-green-100",
    textColor: "text-green-700",
  },
  {
    icon: CalendarCheck,
    title: "Smart Attendance",
    description: "Mark attendance in seconds with grid or list view. Bulk actions included.",
    bgColor: "bg-blue-100",
    textColor: "text-blue-700",
  },
  {
    icon: FileText,
    title: "Results & Report Cards",
    description: "Enter marks, auto-calculate grades, and generate PDF report cards instantly.",
    bgColor: "bg-purple-100",
    textColor: "text-purple-700",
  },
  {
    icon: Users,
    title: "Student Management",
    description: "Complete student profiles with photos, CNIC masking, and class assignments.",
    bgColor: "bg-sky-100",
    textColor: "text-sky-700",
  },
  {
    icon: BarChart3,
    title: "Analytics & Reports",
    description: "Fee reports, attendance trends, and result analytics at a glance.",
    bgColor: "bg-amber-100",
    textColor: "text-amber-700",
  },
  {
    icon: Smartphone,
    title: "Mobile Ready",
    description: "Fully responsive from 320px to 4K. Works on any device, anywhere.",
    bgColor: "bg-orange-100",
    textColor: "text-orange-700",
  },
];

export function Features() {
  return (
    <section id="features" className="bg-slate-50 py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="text-center">
          <h2 className="font-bold text-3xl text-gray-900 sm:text-4xl">
            Everything Your School Needs
          </h2>
          <div className="mx-auto mt-3 h-1 w-20 rounded-full bg-amber-400" />
          <p className="mx-auto mt-4 max-w-2xl text-gray-600">
            Built specifically for Pakistani schools, madrassas, and tuition academies.
          </p>
        </div>
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="h-full transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
                  <CardHeader>
                    <div className={`mb-4 inline-flex rounded-full p-3 ${feature.bgColor}`}>
                      <Icon className={`h-6 w-6 ${feature.textColor}`} />
                    </div>
                    <CardTitle className="text-gray-900 dark:text-white">
                      {feature.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 dark:text-gray-400">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}