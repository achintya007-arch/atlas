import type { Block } from '@/core/types';

/**
 * The Floor is the minimum successful day. It is not a separate entity — it is
 * simply the set of blocks flagged `isFloor`. Evaluating it is therefore a pure
 * filter, never a subsystem.
 *
 * `met` is the answer to the only question that matters on a hard day: "did I do
 * the minimum that still counts as progress?" A day with no Floor defined is
 * vacuously met — there is nothing required, so nothing is owed.
 */
export interface FloorStatus {
  readonly required: number;
  readonly done: number;
  readonly met: boolean;
}

export function evaluateFloor(blocks: readonly Block[]): FloorStatus {
  let required = 0;
  let done = 0;

  for (const b of blocks) {
    if (!b.isFloor) continue;
    required += 1;
    if (b.status === 'done') done += 1;
  }

  return { required, done, met: done >= required };
}
