import type { ISODate } from './time';

/**
 * The Daily Close is the one mandatory sensor. ~30 seconds a night is the entire
 * price of "Atlas knows me": every pattern Atlas ever discovers is computed from
 * this stream. Energy is a 3-tap read — fine enough to power "you work best after
 * football", coarse enough to never make me think.
 */
export type Energy = 'low' | 'med' | 'high';

export interface DailyClose {
  /** One close per day; the date is the primary key. */
  readonly date: ISODate;
  readonly energy: Energy;
  /** A single word. More than a word is friction. */
  readonly mood: string;
  /** What landed today — the one thing worth remembering. Short, free text. */
  readonly landed: string;
  /** Epoch milliseconds the day was sealed. Also a behavioural signal (bedtime). */
  readonly closedAt: number;
}
