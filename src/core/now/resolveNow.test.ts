import { describe, expect, it } from 'vitest';
import { resolveNow } from './resolveNow';
import { block } from '@/core/test/factories';

describe('resolveNow', () => {
  it('returns a calm empty state when nothing is scheduled', () => {
    const s = resolveNow([], 600, 'semester');
    expect(s.current).toBeNull();
    expect(s.next).toBeNull();
    expect(s.mode).toBe('suggestion');
    expect(s.isBehind).toBe(false);
    expect(s.dayProgress).toBe(0);
    expect(s.floor.met).toBe(true); // nothing required, nothing owed
  });

  it('is authoritative (prescription) during a fixed block', () => {
    const gym = block({ kind: 'gym', fixed: true, start: 600, end: 660 });
    const s = resolveNow([gym], 630, 'semester');
    expect(s.current?.id).toBe(gym.id);
    expect(s.mode).toBe('prescription');
  });

  it('only suggests during open (non-fixed) time', () => {
    const dw = block({ kind: 'deepwork', fixed: false, start: 600, end: 660 });
    const s = resolveNow([dw], 630, 'semester');
    expect(s.current?.id).toBe(dw.id);
    expect(s.mode).toBe('suggestion');
  });

  it('picks the next upcoming actionable block', () => {
    const a = block({ start: 540, end: 600, status: 'done' });
    const b = block({ start: 600, end: 660 });
    const c = block({ start: 700, end: 760 });
    const s = resolveNow([c, a, b], 620, 'semester');
    expect(s.current?.id).toBe(b.id);
    expect(s.next?.id).toBe(c.id);
  });

  it('flags behind when a pending block window has elapsed — without judgement', () => {
    const missed = block({ start: 540, end: 600, status: 'pending' });
    const s = resolveNow([missed], 630, 'semester');
    expect(s.isBehind).toBe(true);
    // Recovery, not guilt: there is still a forward move surface.
    expect(s.current).toBeNull();
  });

  it('does not flag behind for blocks that were done or skipped', () => {
    const done = block({ start: 540, end: 600, status: 'done' });
    const skipped = block({ start: 600, end: 660, status: 'skipped' });
    const s = resolveNow([done, skipped], 700, 'semester');
    expect(s.isBehind).toBe(false);
  });

  it('reports day progress as fraction of blocks completed', () => {
    const blocks = [
      block({ start: 540, end: 600, status: 'done' }),
      block({ start: 600, end: 660, status: 'done' }),
      block({ start: 660, end: 720, status: 'pending' }),
      block({ start: 720, end: 780, status: 'pending' }),
    ];
    const s = resolveNow(blocks, 690, 'semester');
    expect(s.dayProgress).toBe(0.5);
  });

  it('offers the most important passed block as a catch-up during open time', () => {
    const missedClass = block({ kind: 'class', isFloor: false, start: 600, end: 660, status: 'pending' });
    const missedFloor = block({ kind: 'deepwork', isFloor: true, start: 540, end: 600, status: 'pending' });
    const s = resolveNow([missedClass, missedFloor], 900, 'semester');
    expect(s.current).toBeNull();
    expect(s.catchUp?.id).toBe(missedFloor.id); // Floor takes priority over the class
  });

  it('never offers a catch-up while a block is current (one ask at a time)', () => {
    const missed = block({ start: 540, end: 600, status: 'pending' });
    const current = block({ start: 660, end: 720, status: 'pending' });
    const s = resolveNow([missed, current], 690, 'semester');
    expect(s.current?.id).toBe(current.id);
    expect(s.catchUp).toBeNull();
  });

  it('collapses to the Floor during a sick season, silencing ambition', () => {
    const floorRest = block({ kind: 'buffer', isFloor: true, start: 600, end: 1440, title: 'Rest' });
    // A pending block whose window has elapsed — in a normal season this is "behind".
    const ambition = block({ kind: 'deepwork', isFloor: false, start: 480, end: 540, status: 'pending' });

    // Sanity: under a normal season the elapsed ambition block makes me behind.
    expect(resolveNow([floorRest, ambition], 630, 'semester').isBehind).toBe(true);

    // Under Sick, ambition is invisible: only the Floor remains, and resting is enough.
    const sick = resolveNow([floorRest, ambition], 630, 'sick');
    expect(sick.current?.id).toBe(floorRest.id);
    expect(sick.isBehind).toBe(false);
    expect(sick.floor.required).toBe(1);
  });
});
