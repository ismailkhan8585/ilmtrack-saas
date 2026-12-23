import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export function maskCnic(cnic: string | null | undefined): string {
  if (!cnic) return "";
  const digits = cnic.replace(/\D/g, "");
  if (digits.length < 5) return "*****-*******-*";
  return `*****-*******-${digits.slice(-1)}`;
}

export function calculateGrade(percentage: number): string {
  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B";
  if (percentage >= 60) return "C";
  if (percentage >= 50) return "D";
  return "F";
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export const MONTH_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;

/** "Mar 2026" for month 3, year 2026 (months are 1-based, as stored). */
export function formatPeriod(month: number, year: number): string {
  return `${MONTH_SHORT[month - 1] ?? month} ${year}`;
}

/** The last `count` calendar months, oldest first, including the current one. */
export function lastMonths(count: number, from = new Date()) {
  const out: { month: number; year: number; label: string }[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(from.getFullYear(), from.getMonth() - i, 1);
    out.push({
      month: d.getMonth() + 1,
      year: d.getFullYear(),
      label: MONTH_SHORT[d.getMonth()],
    });
  }
  return out;
}

/** Compact PKR for chart axes and tight stat tiles: 1.2M, 450K. */
export function formatCompactCurrency(amount: number): string {
  return `Rs ${new Intl.NumberFormat("en-PK", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(amount)}`;
}

/** Local calendar date as YYYY-MM-DD (avoids UTC off-by-one around midnight). */
export function toDateInputValue(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** "Good morning/afternoon/evening" in Pakistan time. */
export function timeGreeting(date = new Date()): string {
  const h = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Karachi" }).format(date)
  );
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

/** e.g. "Monday, 22 December" in Pakistan time. */
export function longToday(date = new Date()): string {
  return new Intl.DateTimeFormat("en-PK", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Karachi" }).format(date);
}
