import type { ISODate, Minutes, Weekday } from '@/core/types';

/**
 * Pure calendar helpers. These take and return plain values; they never read the
 * system clock (that is the job of `lib/clock.ts` at the edge). Computing the
 * weekday in UTC makes the result deterministic and independent of the host's
 * timezone — an `ISODate` denotes a calendar day, nothing finer.
 */

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isISODate(value: string): value is ISODate {
  if (!ISO_DATE.test(value)) return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(time);
}

/** Weekday (0 = Sunday) for an ISO date. Throws on malformed input. */
export function weekdayOf(date: ISODate): Weekday {
  if (!isISODate(date)) {
    throw new RangeError(`weekdayOf: not an ISO date: "${date}"`);
  }
  return new Date(`${date}T00:00:00Z`).getUTCDay() as Weekday;
}

/** Format minutes-since-midnight as `H:MM` / `H:MMam` style is left to the UI. */
export function isValidMinutes(value: Minutes): boolean {
  return Number.isInteger(value) && value >= 0 && value < 1440;
}
