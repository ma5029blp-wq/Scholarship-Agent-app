import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatMileage(miles: number): string {
  return `${new Intl.NumberFormat('en-US').format(miles)} mi`;
}

export function calculateEmi(
  carPrice: number,
  downPayment: number,
  annualInterestRate: number,
  tenureMonths: number,
): {
  monthlyEmi: number;
  principal: number;
  totalInterest: number;
  totalPayable: number;
} {
  const principal = Math.max(0, carPrice - downPayment);
  const months = Math.max(1, tenureMonths);
  const monthlyRate = Math.max(0, annualInterestRate) / 12 / 100;

  if (principal === 0) {
    return { monthlyEmi: 0, principal: 0, totalInterest: 0, totalPayable: 0 };
  }

  if (monthlyRate === 0) {
    const monthlyEmi = principal / months;
    return {
      monthlyEmi: Math.round(monthlyEmi),
      principal,
      totalInterest: 0,
      totalPayable: Math.round(principal),
    };
  }

  const factor = Math.pow(1 + monthlyRate, months);
  const monthlyEmi = (principal * monthlyRate * factor) / (factor - 1);
  const totalPayable = monthlyEmi * months;
  const totalInterest = totalPayable - principal;

  return {
    monthlyEmi: Math.round(monthlyEmi),
    principal: Math.round(principal),
    totalInterest: Math.round(totalInterest),
    totalPayable: Math.round(totalPayable),
  };
}

export function buildWhatsAppUrl(carLabel: string, price: number): string {
  const rawNumber = (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) || '15550194820';
  const digits = rawNumber.replace(/\D/g, '') || '15550194820';
  const message = encodeURIComponent(
    `Hi AutoVista Motors, I'm interested in the ${carLabel} listed at ${formatCurrency(price)}. Is it available for a test drive?`,
  );
  return `https://wa.me/${digits}?text=${message}`;
}
