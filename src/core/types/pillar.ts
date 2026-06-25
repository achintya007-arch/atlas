/**
 * Life pillars. Everything in Atlas rolls up into exactly one of these, so I can
 * always tell whether an area of my life is being neglected.
 *
 * Each pillar carries an *intention* — the lens through which success is judged.
 * A pillar I am `maintaining` (guitar, sleep) succeeds by not decaying; a pillar
 * I am `growing` (career, weight) succeeds only by moving. Conflating the two is
 * the source of phantom guilt, so the distinction is first-class.
 */

export type Pillar = 'health' | 'career' | 'learning' | 'relationships' | 'mind';

export type PillarIntent = 'grow' | 'maintain' | 'recover';

export const PILLARS: readonly Pillar[] = [
  'health',
  'career',
  'learning',
  'relationships',
  'mind',
] as const;
