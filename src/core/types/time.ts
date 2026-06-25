/**
 * Time primitives for Atlas.
 *
 * The whole engine speaks in `Minutes` since local midnight. This is the single
 * canonical unit: it is timezone-agnostic, trivially comparable, and never drags
 * a `Date` object (with all its mutability and locale hazards) into `core/`.
 */

/** Minutes since local midnight. Range: 0 (00:00) .. 1439 (23:59). */
export type Minutes = number;

/** A calendar day in `YYYY-MM-DD` form. No time, no timezone. */
export type ISODate = string;

/** Day of week using the JavaScript convention: 0 = Sunday .. 6 = Saturday. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Minutes in a full day. */
export const MINUTES_PER_DAY = 1440;
