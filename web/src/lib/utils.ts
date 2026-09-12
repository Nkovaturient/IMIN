import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function parseInr(value: string | null | undefined): number | null {
  if (!value) return null;
  const match = value.match(/₹?\s*([\d,]+(?:\.\d+)?)/);
  if (!match) return null;
  const parsed = Number(match[1].replace(/,/g, ''));
  return Number.isFinite(parsed) ? parsed : null;
}

export function parseYears(value: string | null | undefined): number | null {
  if (!value) return null;
  const match = value.match(/(\d+)\s*year/i);
  return match ? Number(match[1]) : null;
}

export function parseDays(value: string | null | undefined): number | null {
  if (!value) return null;
  const match = value.match(/(\d+)\s*day/i);
  return match ? Number(match[1]) : null;
}

export function parseMonths(value: string | null | undefined): number | null {
  if (!value) return null;
  const match = value.match(/(\d+)\s*month/i);
  return match ? Number(match[1]) : null;
}

export function parsePercent(value: string | null | undefined): number | null {
  if (!value) return null;
  const match = value.match(/(\d+(?:\.\d+)?)\s*%/);
  return match ? Number(match[1]) : null;
}
