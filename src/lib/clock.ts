import type { ISODate, Minutes } from '@/core/types';

/**
 * The single edge where Atlas reads the real clock. `core` never does this — it
 * receives time as a value, which is what makes it deterministic and testable.
 */

/** Minutes since local midnight, right now. */
export function nowMinutes(d: Date = new Date()): Minutes {
  return d.getHours() * 60 + d.getMinutes();
}

/** Today's local calendar date as `YYYY-MM-DD`. */
export function todayISO(d: Date = new Date()): ISODate {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
