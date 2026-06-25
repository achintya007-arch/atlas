import { describe, expect, it } from 'vitest';
import { evaluateFloor } from './evaluateFloor';
import { block } from '@/core/test/factories';

describe('evaluateFloor', () => {
  it('is met when there is no Floor defined', () => {
    const s = evaluateFloor([block({ isFloor: false })]);
    expect(s).toEqual({ required: 0, done: 0, met: true });
  });

  it('counts only Floor blocks toward required and done', () => {
    const s = evaluateFloor([
      block({ isFloor: true, status: 'done' }),
      block({ isFloor: true, status: 'pending' }),
      block({ isFloor: false, status: 'done' }), // ambition — ignored
    ]);
    expect(s).toEqual({ required: 2, done: 1, met: false });
  });

  it('is met only when every Floor block is done', () => {
    const s = evaluateFloor([
      block({ isFloor: true, status: 'done' }),
      block({ isFloor: true, status: 'done' }),
    ]);
    expect(s.met).toBe(true);
  });

  it('treats a skipped Floor block as not done', () => {
    const s = evaluateFloor([
      block({ isFloor: true, status: 'done' }),
      block({ isFloor: true, status: 'skipped' }),
    ]);
    expect(s).toEqual({ required: 2, done: 1, met: false });
  });
});
