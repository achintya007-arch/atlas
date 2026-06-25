import { describe, expect, it } from 'vitest';
import { generateInstances } from './generateInstances';
import { template } from '@/core/test/factories';

// 2026-06-25 is a Thursday (weekday 4); 2026-06-27 is a Saturday (weekday 6).
const THURSDAY = '2026-06-25';
const SATURDAY = '2026-06-27';

describe('generateInstances', () => {
  it('materializes a weekly template only on matching weekdays', () => {
    const t = template({
      recurrence: { type: 'weekly', days: [4], start: 600, end: 660 },
    });
    expect(generateInstances([t], THURSDAY)).toHaveLength(1);
    expect(generateInstances([t], SATURDAY)).toHaveLength(0);
  });

  it('materializes a one-off template only on its exact date', () => {
    const t = template({
      recurrence: { type: 'oneoff', date: THURSDAY, start: 540, end: 600 },
    });
    expect(generateInstances([t], THURSDAY)).toHaveLength(1);
    expect(generateInstances([t], SATURDAY)).toHaveLength(0);
  });

  it('skips inactive templates but is otherwise deterministic and idempotent', () => {
    const active = template({ id: 'a', recurrence: { type: 'weekly', days: [4], start: 600, end: 660 } });
    const inactive = template({ id: 'b', active: false, recurrence: { type: 'weekly', days: [4], start: 700, end: 760 } });

    const first = generateInstances([active, inactive], THURSDAY);
    const second = generateInstances([active, inactive], THURSDAY);

    expect(first).toHaveLength(1);
    expect(first[0]?.id).toBe('a:2026-06-25'); // deterministic id
    expect(first).toEqual(second); // idempotent
  });

  it('snapshots template fields and starts blocks pending', () => {
    const t = template({
      id: 'gym',
      kind: 'gym',
      title: 'Push Day',
      pillar: 'health',
      fixed: true,
      isFloor: true,
      recurrence: { type: 'weekly', days: [4], start: 1080, end: 1140 },
    });
    const [b] = generateInstances([t], THURSDAY);
    expect(b).toMatchObject({
      templateId: 'gym',
      kind: 'gym',
      title: 'Push Day',
      pillar: 'health',
      fixed: true,
      isFloor: true,
      start: 1080,
      end: 1140,
      status: 'pending',
    });
  });

  it('returns blocks ordered by start time', () => {
    const late = template({ id: 'l', recurrence: { type: 'weekly', days: [4], start: 1080, end: 1140 } });
    const early = template({ id: 'e', recurrence: { type: 'weekly', days: [4], start: 480, end: 540 } });
    const out = generateInstances([late, early], THURSDAY);
    expect(out.map((b) => b.templateId)).toEqual(['e', 'l']);
  });
});
