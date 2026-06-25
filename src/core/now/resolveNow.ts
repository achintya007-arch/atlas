import type { Block, Minutes, Season } from '@/core/types';
import { evaluateFloor, type FloorStatus } from '@/core/floor/evaluateFloor';
import { seasonProfile } from '@/core/season/seasonProfiles';

/**
 * NowState is the entire answer to the only question Atlas exists to answer:
 * "what is the best next move, right now?" It is derived, never stored — a pure
 * projection of (today's blocks, the current minute, the season).
 */
export interface NowState {
  /** The block happening now, or null during open time. */
  readonly current: Block | null;
  /** The next block that has not yet started. */
  readonly next: Block | null;
  /**
   * Authority level for the current moment. During a `fixed` block Atlas may be
   * authoritative (`prescription`); otherwise it only ever offers (`suggestion`).
   */
  readonly mode: 'prescription' | 'suggestion';
  /**
   * True when a block's window has passed without being done or skipped. Drives
   * calm recovery — "here's the next move" — never guilt.
   */
  readonly isBehind: boolean;
  /**
   * The single most important unresolved block whose window has already passed —
   * offered as a calm catch-up so a real day can be recorded honestly (and the
   * Floor stays truthful). Floor blocks take priority, then the most recent. Only
   * set during open time, so Atlas never asks for two things at once.
   */
  readonly catchUp: Block | null;
  readonly floor: FloorStatus;
  /** Fraction of the day's blocks completed, 0..1. */
  readonly dayProgress: number;
}

function isActionable(b: Block): boolean {
  return b.status === 'pending' || b.status === 'active';
}

/**
 * Resolve the current state of the day.
 *
 * Pure and synchronous (sub-millisecond). The season is applied first: in a
 * collapsed season (sick, recovery) only Floor blocks are visible, so everything
 * downstream — current, next, behind, progress — reflects the smaller day.
 */
export function resolveNow(
  blocks: readonly Block[],
  now: Minutes,
  season: Season,
): NowState {
  const profile = seasonProfile(season);
  const visible = profile.collapseToFloor ? blocks.filter((b) => b.isFloor) : blocks;

  const ordered = [...visible].sort((a, b) => a.start - b.start || a.end - b.end);

  let current: Block | null = null;
  let next: Block | null = null;
  let isBehind = false;
  let total = 0;
  let done = 0;

  for (const b of ordered) {
    total += 1;
    if (b.status === 'done') done += 1;

    const within = now >= b.start && now < b.end;
    if (within && current === null && isActionable(b)) {
      current = b;
    }

    if (b.start > now && next === null && isActionable(b)) {
      next = b;
    }

    // A pending block whose window has fully elapsed is a missed block.
    if (b.end <= now && b.status === 'pending') {
      isBehind = true;
    }
  }

  let catchUp: Block | null = null;
  if (current === null) {
    const missed = ordered.filter((b) => b.end <= now && b.status === 'pending');
    // Floor first, then most recent — the one most worth resolving.
    missed.sort((a, b) => Number(b.isFloor) - Number(a.isFloor) || b.start - a.start);
    catchUp = missed[0] ?? null;
  }

  return {
    current,
    next,
    mode: current?.fixed ? 'prescription' : 'suggestion',
    isBehind,
    catchUp,
    floor: evaluateFloor(visible),
    dayProgress: total === 0 ? 0 : done / total,
  };
}
