import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format a number as Indian Rupees (e.g. ₹12,34,567) */
export function formatINR(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

/** Format a number as INR in compact form (e.g. ₹1.2 Cr, ₹45 L) */
export function formatINRCompact(value: number): string {
  if (value >= 1_00_00_000) {
    return `₹${(value / 1_00_00_000).toFixed(2)} Cr`;
  }
  if (value >= 1_00_000) {
    return `₹${(value / 1_00_000).toFixed(1)} L`;
  }
  if (value >= 1_000) {
    return `₹${(value / 1_000).toFixed(1)} K`;
  }
  return `₹${value.toFixed(0)}`;
}

/** Round to 2 decimal places */
export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Generate a simple unique ID */
export function generateId(): string {
  return Math.random().toString(36).slice(2, 9);
}
