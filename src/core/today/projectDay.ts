import type { Block, Minutes } from '@/core/types';

/**
 * TODAY is another projection of the same engine — never a second scheduler. It
 * takes the day's already-generated instances and classifies each one's position
 * in the day's timeline. Pure and synchronous, like the rest of `core`.
 *
 * Calm by construction: a passed-but-unresolved block is simply `missed` — a
 * neutral fact, never an error. The UI renders these states; it does not decide
 * them.
 */
export type TimelineState = 'done' | 'skipped' | 'current' | 'missed' | 'upcoming';

export interface TodayItem {
  readonly block: Block;
  readonly state: TimelineState;
}

export function projectDay(blocks: readonly Block[], now: Minutes): TodayItem[] {
  return [...blocks]
    .sort((a, b) => a.start - b.start || a.end - b.end)
    .map((block) => ({ block, state: stateOf(block, now) }));
}

function stateOf(block: Block, now: Minutes): TimelineState {
  if (block.status === 'done') return 'done';
  if (block.status === 'skipped') return 'skipped';
  if (now >= block.start && now < block.end) return 'current';
  if (block.end <= now) return 'missed';
  return 'upcoming';
}
