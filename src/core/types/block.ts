import type { ISODate, Minutes } from './time';
import type { Pillar } from './pillar';
import type { BlockProgress, PlaybookSnapshot } from './playbook';

/**
 * The kind of a block. Deliberately models *life*, not university — there is no
 * "Semester 7" concept here. New kinds are added as life changes (e.g. 'work').
 */
export type BlockKind =
  | 'class'
  | 'gym'
  | 'football'
  | 'deepwork'
  | 'relationship'
  | 'guitar'
  | 'meal'
  | 'buffer';

export type BlockStatus = 'pending' | 'active' | 'done' | 'skipped';

/**
 * A Block is a concrete, materialized instance for a specific day — generated
 * from a Template (see `template.ts`). It is a *snapshot*: it copies the fields
 * it needs at generation time, so editing a template tomorrow never rewrites the
 * history of what already happened. Completions are recorded against the block,
 * never against the template.
 */
export interface Block {
  /** Deterministic: `${templateId}:${date}`, so re-generation is idempotent. */
  readonly id: string;
  readonly templateId: string;
  readonly date: ISODate;
  readonly kind: BlockKind;
  readonly title: string;
  readonly pillar: Pillar;
  readonly start: Minutes;
  readonly end: Minutes;
  /**
   * Fixed blocks have an externally-imposed time (a class, a scheduled call) and
   * Atlas may be *authoritative* about them. Non-fixed blocks live in open time,
   * where Atlas only ever *suggests*.
   */
  readonly fixed: boolean;
  /** Whether this block counts toward the day's Floor (minimum successful day). */
  readonly isFloor: boolean;
  readonly status: BlockStatus;
  /** The long-term goal this block ladders up to (the Main Goal). Snapshotted from the template. */
  readonly identity?: string | undefined;
  /** The playbook this block executes, if any. Copied from the template. */
  readonly playbookId?: string | undefined;
  /** Frozen guide content, snapshotted at generation. Immutable history. */
  readonly guide?: PlaybookSnapshot | undefined;
  /** Mutable, instance-specific execution state — frozen into the completion. */
  readonly progress?: BlockProgress | undefined;
}
