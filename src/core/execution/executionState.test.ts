import { describe, expect, it } from 'vitest';
import { executionState } from './executionState';
import { block } from '@/core/test/factories';
import type { PlaybookSnapshot } from '@/core/types';

const guide: PlaybookSnapshot = {
  playbookId: 'pb1',
  version: 1,
  title: 'Deep Work',
  objective: 'Default objective',
  steps: [
    { id: 's1', title: 'Outline', detail: '10 min' },
    { id: 's2', title: 'Draft' },
  ],
};

describe('executionState', () => {
  it('reports no guide for a block without one; hero falls back to the title', () => {
    const b = block({ title: 'Guitar', start: 600, end: 660 });
    const s = executionState(b, 630);
    expect(s.hasGuide).toBe(false);
    expect(s.stepCount).toBe(0);
    expect(s.hero).toEqual({ kind: 'title', text: 'Guitar', detail: null });
  });

  it('makes the current (first unchecked) step the hero — the knowable next action', () => {
    const b = block({ guide, start: 600, end: 700, progress: { objective: "Today's focus", checkedStepIds: [] } });
    const s = executionState(b, 630);
    expect(s.hero).toEqual({ kind: 'action', text: 'Outline', detail: '10 min' });
    expect(s.currentStep?.id).toBe('s1');
    expect(s.currentIndex).toBe(0);
    expect(s.nextStepTitle).toBe('Draft');
  });

  it('advances the hero as steps are checked', () => {
    const b = block({ guide, progress: { checkedStepIds: ['s1'] } });
    const s = executionState(b, 630);
    expect(s.hero.text).toBe('Draft');
    expect(s.currentIndex).toBe(1);
    expect(s.checkedCount).toBe(1);
  });

  it("falls back to today's focus as hero once the sequence is complete", () => {
    const b = block({ guide, progress: { objective: 'Ship the parser', checkedStepIds: ['s1', 's2'] } });
    const s = executionState(b, 630);
    expect(s.currentStep).toBeNull();
    expect(s.hero).toEqual({ kind: 'focus', text: 'Ship the parser', detail: null });
  });

  it('computes time as elapsed / remaining / progress, clamped to the block', () => {
    const b = block({ start: 600, end: 700 });
    const s = executionState(b, 650);
    expect(s.time).toMatchObject({ start: 600, end: 700, elapsed: 50, remaining: 50, progress: 0.5 });

    const before = executionState(b, 580).time;
    expect(before).toMatchObject({ elapsed: 0, remaining: 120, progress: 0 });
    const after = executionState(b, 720).time;
    expect(after).toMatchObject({ elapsed: 100, remaining: 0, progress: 1 });
  });
});
