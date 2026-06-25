import type { ISODate, Minutes } from '@/core/types';

/** Presentational helpers only — formatting is rendering, never a decision. */

/**
 * Format an ISO date as "Thursday, June 25" in the local calendar. Built from
 * local components on purpose: `new Date('2026-06-25')` parses as UTC midnight
 * and would render the previous day in any timezone behind UTC.
 */
export function longDate(iso: ISODate): string {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function minutesToLabel(m: Minutes): string {
  const h24 = Math.floor(m / 60);
  const min = m % 60;
  const period = h24 < 12 ? 'AM' : 'PM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(min).padStart(2, '0')} ${period}`;
}

export function rangeLabel(start: Minutes, end: Minutes): string {
  return `${minutesToLabel(start)} – ${minutesToLabel(end)}`;
}

export function greeting(m: Minutes): string {
  if (m < 5 * 60) return 'Still up';
  if (m < 12 * 60) return 'Good morning';
  if (m < 17 * 60) return 'Good afternoon';
  if (m < 22 * 60) return 'Good evening';
  return 'Winding down';
}
