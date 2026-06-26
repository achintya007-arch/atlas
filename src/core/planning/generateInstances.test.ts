import { describe, expect, it } from 'vitest';
import { generateInstances } from './generateInstances';
import { playbook, template } from '@/core/test/factories';

// 2026-06-25 is a Thursday (weekday 4); 2026-06-27 is a Saturday (weekday 6).
const THURSDAY = '2026-06-25';
const SATURDAY = '2026-06-27';

describe('generateInstances', () => {
  it('materializes a weekly template only on matching weekdays', () => {
    const t = template({ recurrence: { type: 'weekly', days: [4], start: 600, end: 660 } });
    expect(generateInstances([t], [], THURSDAY)).toHaveLength(1);
    expect(generateInstances([t], [], SATURDAY)).toHaveLength(0);
  });

  it('materializes a one-off template only on its exact date', () => {
    const t = template({ recurrence: { type: 'oneoff', date: THURSDAY, start: 540, end: 600 } });
    expect(generateInstances([t], [], THURSDAY)).toHaveLength(1);
    expect(generateInstances([t], [], SATURDAY)).toHaveLength(0);
  });

  it('skips inactive templates but is otherwise deterministic and idempotent', () => {
    const active = template({ id: 'a', recurrence: { type: 'weekly', days: [4], start: 600, end: 660 } });
    const inactive = template({ id: 'b', active: false, recurrence: { type: 'weekly', days: [4], start: 700, end: 760 } });

    const first = generateInstances([active, inactive], [], THURSDAY);
    const second = generateInstances([active, inactive], [], THURSDAY);

    expect(first).toHaveLength(1);
    expect(first[0]?.id).toBe('a:2026-06-25');
    expect(first).toEqual(second);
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
    const [b] = generateInstances([t], [], THURSDAY);
    expect(b).toMatchObject({ templateId: 'gym', kind: 'gym', title: 'Push Day', status: 'pending' });
    expect(b?.guide).toBeUndefined();
  });

  it('returns blocks ordered by start time', () => {
    const late = template({ id: 'l', recurrence: { type: 'weekly', days: [4], start: 1080, end: 1140 } });
    const early = template({ id: 'e', recurrence: { type: 'weekly', days: [4], start: 480, end: 540 } });
    const out = generateInstances([late, early], [], THURSDAY);
    expect(out.map((b) => b.templateId)).toEqual(['e', 'l']);
  });

  it('attaches a frozen guide snapshot when a template references a playbook', () => {
    const pb = playbook({ id: 'pb-deepwork', version: 3, objective: 'Ship the thing', steps: [{ id: 's1', title: 'Outline' }] });
    const t = template({ id: 'dw', playbookId: 'pb-deepwork', recurrence: { type: 'weekly', days: [4], start: 600, end: 660 } });

    const [b] = generateInstances([t], [pb], THURSDAY);
    expect(b?.playbookId).toBe('pb-deepwork');
    expect(b?.guide?.version).toBe(3);
    expect(b?.guide?.objective).toBe('Ship the thing');
    expect(b?.guide?.steps.map((s) => s.id)).toEqual(['s1']);
  });

  it('handles a dangling playbook reference gracefully (no guide)', () => {
    const t = template({ id: 'dw', playbookId: 'missing', recurrence: { type: 'weekly', days: [4], start: 600, end: 660 } });
    const [b] = generateInstances([t], [], THURSDAY);
    expect(b?.playbookId).toBeUndefined();
    expect(b?.guide).toBeUndefined();
  });
});
