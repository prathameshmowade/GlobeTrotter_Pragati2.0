import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    + '-' + Math.random().toString(36).substring(2, 10);
}

export function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateRange(start: string, end: string): string {
  const startDate = new Date(start);
  const endDate = new Date(end);
  
  if (startDate.getMonth() === endDate.getMonth() && startDate.getFullYear() === endDate.getFullYear()) {
    return `${startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${endDate.getDate()}, ${endDate.getFullYear()}`;
  }
  
  return `${formatDate(start)} - ${formatDate(end)}`;
}

export function getDaysBetween(start: string, end: string): number {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
}

export function getTripStatus(startDate: string, endDate: string): 'upcoming' | 'ongoing' | 'completed' {
  const now = new Date();
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  if (now < start) return 'upcoming';
  if (now > end) return 'completed';
  return 'ongoing';
}

export const BUDGET_COLORS = {
  sightseeing: '#6366f1',
  food: '#f59e0b',
  adventure: '#ef4444',
  culture: '#8b5cf6',
  nightlife: '#ec4899',
  shopping: '#14b8a6',
  nature: '#22c55e',
  relaxation: '#06b6d4',
  transport: '#64748b',
  accommodation: '#f97316',
} as const;

export const CATEGORY_LABELS: Record<string, string> = {
  sightseeing: '🏛️ Sightseeing',
  food: '🍽️ Food & Dining',
  adventure: '🏔️ Adventure',
  culture: '🎭 Culture',
  nightlife: '🌙 Nightlife',
  shopping: '🛍️ Shopping',
  nature: '🌿 Nature',
  relaxation: '🧘 Relaxation',
  transport: '🚗 Transport',
  accommodation: '🏨 Accommodation',
};

export const REGIONS = [
  'Europe',
  'Asia',
  'North America',
  'South America',
  'Africa',
  'Oceania',
  'Middle East',
] as const;
