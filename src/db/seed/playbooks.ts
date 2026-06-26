import type { BlockKind, Playbook } from '@/core/types';

/**
 * Default execution guide per kind. Football, guitar, meal and buffer intentionally
 * have none — they stay guide-less. Shared by the seed and by the one-time backfill
 * that links pre-execution-layer templates to their guides.
 */
export const DEFAULT_PLAYBOOK_BY_KIND: Partial<Record<BlockKind, string>> = {
  class: 'pb-class',
  deepwork: 'pb-deepwork',
  gym: 'pb-gym',
  relationship: 'pb-relationship',
};

/**
 * Starter execution guides — DATA, not architecture. Generic and reusable; the
 * same shapes carry from Semester 7 into MS, a job, and beyond. Daily-specific
 * values (today's objective, ticks, notes) are filled per-instance and never live
 * here. `objective` is left undefined where the objective is genuinely a daily
 * decision, so Atlas prompts for it in the block.
 */
export const SEED_PLAYBOOKS: readonly Playbook[] = [
  {
    id: 'pb-deepwork',
    version: 1,
    updatedAt: 0,
    title: 'Deep Work',
    purpose: 'Builds the portfolio that gets me into a top MS and toward AI Engineer.',
    steps: [],
    definitionOfDone: 'A concrete artifact exists — a commit, a draft, or a solved problem.',
    avoid: ['"Research" rabbit holes', 'Switching tasks mid-sprint', 'Phone within reach'],
    afterwards: 'Note the next first action so tomorrow starts without thinking.',
    resources: [{ id: 'r1', label: 'GitHub', kind: 'link', value: 'https://github.com' }],
  },
  {
    id: 'pb-gym',
    version: 1,
    updatedAt: 0,
    title: 'Gym',
    purpose: 'Strength and fat loss — a brain investment, not vanity.',
    objective: 'Beat last session by one rep or 2.5kg somewhere.',
    steps: [
      { id: 's1', title: '5-minute warm-up' },
      { id: 's2', title: 'Compound lift — 4×8' },
      { id: 's3', title: 'Accessory — 3×10' },
      { id: 's4', title: 'Core — 3 sets' },
      { id: 's5', title: 'Cooldown stretch' },
    ],
    definitionOfDone: 'All planned sets done; progression noted.',
    avoid: ['Skipping the warm-up', 'Ego-lifting with bad form', 'Phone between sets'],
    afterwards: 'Protein within the hour; log the weights.',
  },
  {
    id: 'pb-relationship',
    version: 1,
    updatedAt: 0,
    title: 'Relationship',
    purpose: 'A pillar, not a reward. Presence matters more than minutes.',
    objective: 'Be fully present — listen more than you speak.',
    steps: [],
    definitionOfDone: 'I was present — not half-here.',
    avoid: ['Half-attention while scrolling', 'Bringing project stress in unacknowledged'],
    afterwards: 'Jot one thing I appreciated today.',
  },
  {
    id: 'pb-class',
    version: 1,
    updatedAt: 0,
    title: 'Class',
    purpose: 'Maintain CGPA efficiently; depth only where it compounds.',
    objective: 'Capture the one key idea.',
    steps: [],
    definitionOfDone: 'Key idea and any action captured.',
    avoid: ['Passive listening', 'Transcribing everything'],
    afterwards: 'File the key idea; add deadlines to projects.',
  },
];
