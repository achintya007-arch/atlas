import type { Block, BlockKind, BlockStatus, Playbook, Template } from '@/core/types';

/**
 * Tiny builders so tests read as intent, not boilerplate. Not part of the
 * shipped engine — purely test support.
 */

let seq = 0;

export function block(overrides: Partial<Block> = {}): Block {
  seq += 1;
  const id = overrides.id ?? `t${seq}:2026-06-25`;
  return {
    id,
    templateId: overrides.templateId ?? `t${seq}`,
    date: '2026-06-25',
    kind: (overrides.kind ?? 'deepwork') as BlockKind,
    title: overrides.title ?? 'Block',
    pillar: overrides.pillar ?? 'career',
    start: overrides.start ?? 600,
    end: overrides.end ?? 660,
    fixed: overrides.fixed ?? false,
    isFloor: overrides.isFloor ?? false,
    status: (overrides.status ?? 'pending') as BlockStatus,
    ...overrides,
  };
}

export function playbook(overrides: Partial<Playbook> = {}): Playbook {
  seq += 1;
  return {
    id: overrides.id ?? `pb${seq}`,
    title: overrides.title ?? 'Playbook',
    version: overrides.version ?? 1,
    updatedAt: overrides.updatedAt ?? 0,
    steps: overrides.steps ?? [{ id: 's1', title: 'Step one' }],
    ...overrides,
  };
}

export function template(overrides: Partial<Template> = {}): Template {
  seq += 1;
  return {
    id: overrides.id ?? `tpl${seq}`,
    kind: overrides.kind ?? 'deepwork',
    title: overrides.title ?? 'Template',
    pillar: overrides.pillar ?? 'career',
    recurrence: overrides.recurrence ?? {
      type: 'weekly',
      days: [1, 2, 3, 4, 5],
      start: 600,
      end: 660,
    },
    fixed: overrides.fixed ?? false,
    isFloor: overrides.isFloor ?? false,
    active: overrides.active ?? true,
    ...overrides,
  };
}
