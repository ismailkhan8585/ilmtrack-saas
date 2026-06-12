"use client";

import { motion } from "framer-motion";
import { ArrowDown, ArrowUp, type LucideIcon } from "lucide-react";
import * as Icons from "lucide-react";
import { cn } from "@/lib/utils";

export function StatsCard({
  title,
  value,
  trend,
  trendUp,
  icon: Icon,
  accentColor = "border-brand-500",
  iconBg = "bg-brand-500/10 text-brand-500",
  index = 0,
}: {
  title: string;
  value: string | number;
  trend?: string;
  trendUp?: boolean;
  icon: string | LucideIcon;
  accentColor?: string;
  iconBg?: string;
  index?: number;
}) {
  const IconComp: any =
    typeof Icon === "string" ? (Icons as any)[Icon] ?? Icons.Users : Icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.3 }}
      className={cn(
        "rounded-2xl border-l-4 bg-white p-6 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover dark:bg-slate-900",
        accentColor
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-2 font-display text-4xl font-bold text-gray-900 dark:text-white">
            {value}
          </p>
          {trend && (
            <div
              className={cn(
                "mt-2 flex items-center gap-1 text-sm font-medium",
                trendUp ? "text-green-600" : "text-red-500"
              )}
            >
              {trendUp ? (
                <ArrowUp className="h-4 w-4" />
              ) : (
                <ArrowDown className="h-4 w-4" />
              )}
              {trend}
            </div>
          )}
        </div>
        <div className={cn("rounded-full p-3", iconBg)}>
          <IconComp className="h-6 w-6" />
        </div>
      </div>
    </motion.div>
  );
}
