import { describe, expect, it } from 'vitest';
import { projectDay } from './projectDay';
import { block } from '@/core/test/factories';

describe('projectDay', () => {
  it('orders blocks chronologically and classifies each state', () => {
    const items = projectDay(
      [
        block({ start: 660, end: 720, status: 'pending' }), // upcoming (now=630)
        block({ start: 480, end: 540, status: 'done' }), // done
        block({ start: 540, end: 600, status: 'pending' }), // missed (window passed)
        block({ start: 600, end: 660, status: 'pending' }), // current
        block({ start: 720, end: 780, status: 'skipped' }), // skipped
      ],
      630,
    );

    expect(items.map((i) => i.state)).toEqual(['done', 'missed', 'current', 'upcoming', 'skipped']);
    expect(items.map((i) => i.block.start)).toEqual([480, 540, 600, 660, 720]); // sorted
  });

  it('treats a passed, unresolved block as a calm "missed", never an error', () => {
    const [item] = projectDay([block({ start: 540, end: 600, status: 'pending' })], 900);
    expect(item?.state).toBe('missed');
  });

  it('returns an empty list for a day with no blocks', () => {
    expect(projectDay([], 600)).toEqual([]);
  });
});
