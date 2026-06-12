"use client";

import { CountUp } from "@/components/animations/count-up";

export function StatsSection() {
  return (
    <section className="bg-brand-500 py-20">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 md:grid-cols-4">
        {[
          { end: 500, suffix: "+", label: "Schools" },
          { end: 50000, suffix: "+", label: "Students" },
          { end: 2, prefix: "Rs.", suffix: "Cr+", label: "Collected" },
          { end: 4.9, suffix: "★", label: "Rating" },
        ].map((stat) => (
          <div key={stat.label} className="text-center text-white">
            <p className="font-display text-4xl font-bold md:text-5xl">
              <CountUp end={stat.end} suffix={stat.suffix} prefix={stat.prefix ?? ""} />
            </p>
            <p className="mt-2 text-gray-300">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
