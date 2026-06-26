import type { ISODate, Minutes, Weekday } from './time';
import type { BlockKind } from './block';
import type { Pillar } from './pillar';

/**
 * Recurrence describes *when* a template materializes into blocks. It is generic
 * by design — days-of-week or a single date — so the engine is not tied to any
 * particular life phase. A semester timetable, a gym split, and a one-off exam
 * are all expressed here without the engine knowing what a "semester" is.
 */
export type Recurrence =
  | {
      readonly type: 'weekly';
      readonly days: readonly Weekday[];
      readonly start: Minutes;
      readonly end: Minutes;
    }
  | {
      readonly type: 'oneoff';
      readonly date: ISODate;
      readonly start: Minutes;
      readonly end: Minutes;
    };

/**
 * A Template is the reusable, deduplicated source of truth. It is meant to
 * survive for years: "Push Day", "Relationship Evening", a course's weekly slot.
 * Templates generate Blocks; Blocks accrue Completions. Data is never duplicated
 * across days — only generated from these.
 */
export interface Template {
  readonly id: string;
  readonly kind: BlockKind;
  readonly title: string;
  readonly pillar: Pillar;
  readonly recurrence: Recurrence;
  readonly fixed: boolean;
  /** Does an instance of this template count toward the daily Floor by default? */
  readonly isFloor: boolean;
  /** Inactive templates stop generating new blocks but keep their history. */
  readonly active: boolean;
  /**
   * Optional identity link — the long-term "why" this work ladders up to
   * (e.g. "AI Engineer"). Surfaced on completion and in reflection, never nagged.
   */
  readonly identity?: string | undefined;
  /** Optional reference to the reusable execution guide for blocks of this template. */
  readonly playbookId?: string | undefined;
}
