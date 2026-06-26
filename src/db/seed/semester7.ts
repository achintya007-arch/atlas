import type { Template } from '@/core/types';
import { DEFAULT_PLAYBOOK_BY_KIND } from './playbooks';

/**
 * Semester 7 as DATA, not architecture. The engine knows nothing about semesters;
 * this is simply the set of templates I am living by right now. When this season
 * of life ends, these rows are replaced — the engine does not change.
 *
 * Times are minutes since midnight. Weekdays: 0=Sun … 6=Sat.
 */
const t = (tpl: Template): Template => {
  const fallback = DEFAULT_PLAYBOOK_BY_KIND[tpl.kind];
  return tpl.playbookId === undefined && fallback ? { ...tpl, playbookId: fallback } : tpl;
};

export const SEMESTER7_TEMPLATES: readonly Template[] = [
  // ── Classes (fixed, learning) ──────────────────────────────────────────────
  t({ id: 'cls-sts', kind: 'class', title: 'STS', pillar: 'learning', fixed: true, isFloor: false, active: true,
      recurrence: { type: 'weekly', days: [1, 2, 3], start: 600, end: 660 } }),
  t({ id: 'cls-blockchain-mon', kind: 'class', title: 'Blockchain', pillar: 'learning', fixed: true, isFloor: false, active: true,
      recurrence: { type: 'weekly', days: [1], start: 660, end: 720 } }),
  t({ id: 'cls-blockchain-thu', kind: 'class', title: 'Blockchain', pillar: 'learning', fixed: true, isFloor: false, active: true,
      recurrence: { type: 'weekly', days: [4], start: 780, end: 840 } }),
  t({ id: 'cls-blockchain-fri', kind: 'class', title: 'Blockchain', pillar: 'learning', fixed: true, isFloor: false, active: true,
      recurrence: { type: 'weekly', days: [5], start: 540, end: 600 } }),
  t({ id: 'cls-crypto-tue', kind: 'class', title: 'Cryptography', pillar: 'learning', fixed: true, isFloor: false, active: true,
      recurrence: { type: 'weekly', days: [2], start: 660, end: 720 } }),
  t({ id: 'cls-crypto-thu', kind: 'class', title: 'Cryptography', pillar: 'learning', fixed: true, isFloor: false, active: true,
      recurrence: { type: 'weekly', days: [4], start: 600, end: 660 } }),
  t({ id: 'cls-crypto-fri', kind: 'class', title: 'Cryptography', pillar: 'learning', fixed: true, isFloor: false, active: true,
      recurrence: { type: 'weekly', days: [5], start: 480, end: 540 } }),
  t({ id: 'cls-agentai-tue', kind: 'class', title: 'Agent AI Systems', pillar: 'learning', fixed: true, isFloor: false, active: true, identity: 'Become an AI Engineer',
      recurrence: { type: 'weekly', days: [2], start: 780, end: 840 } }),
  t({ id: 'cls-agentai-wed', kind: 'class', title: 'Agent AI Systems', pillar: 'learning', fixed: true, isFloor: false, active: true, identity: 'Become an AI Engineer',
      recurrence: { type: 'weekly', days: [3], start: 660, end: 720 } }),
  t({ id: 'cls-agentai-lab', kind: 'class', title: 'Agent AI Lab', pillar: 'learning', fixed: true, isFloor: false, active: true, identity: 'Become an AI Engineer',
      recurrence: { type: 'weekly', days: [1], start: 840, end: 960 } }),
  t({ id: 'cls-viva', kind: 'class', title: 'Comprehensive Viva', pillar: 'learning', fixed: true, isFloor: false, active: true,
      recurrence: { type: 'weekly', days: [4], start: 840, end: 960 } }),

  // ── The Floor + the pillars (life templates) ───────────────────────────────
  t({ id: 'deepwork', kind: 'deepwork', title: 'Deep Work', pillar: 'career', fixed: false, isFloor: true, active: true, identity: 'Become an AI Engineer',
      recurrence: { type: 'weekly', days: [1, 2, 3, 4, 5, 6], start: 960, end: 1050 } }),
  t({ id: 'relationship', kind: 'relationship', title: 'Relationship', pillar: 'relationships', fixed: false, isFloor: true, active: true, identity: 'Strengthen my relationship',
      recurrence: { type: 'weekly', days: [0, 1, 2, 3, 4, 5, 6], start: 1200, end: 1320 } }),
  t({ id: 'gym', kind: 'gym', title: 'Gym', pillar: 'health', fixed: true, isFloor: false, active: true, identity: 'Become healthier',
      recurrence: { type: 'weekly', days: [1, 2, 4, 5], start: 1080, end: 1130 } }),
  t({ id: 'football', kind: 'football', title: 'Football', pillar: 'health', fixed: true, isFloor: false, active: true, identity: 'Become healthier',
      recurrence: { type: 'weekly', days: [3, 6], start: 1020, end: 1110 } }),
  t({ id: 'guitar', kind: 'guitar', title: 'Guitar', pillar: 'mind', fixed: false, isFloor: false, active: true,
      recurrence: { type: 'weekly', days: [0, 1, 2, 3, 4, 5, 6], start: 1320, end: 1350 } }),
];
