import type { Block, ISODate, Template } from '@/core/types';
import { weekdayOf } from '@/core/time/date';

/**
 * Materialize the Blocks for a single day from a set of Templates.
 *
 * This is the Template → Instance step. It is pure and idempotent: the same
 * templates and date always yield the same blocks, with deterministic ids, so it
 * is safe to call on every app open. It produces blocks in `pending` state and
 * snapshots the template's fields — later edits to the template never reach back
 * and rewrite an already-generated day.
 *
 * Status and completion are applied *after* generation by merging with stored
 * instances in the db layer; this function has no knowledge of what was done.
 */
export function generateInstances(templates: readonly Template[], date: ISODate): Block[] {
  const weekday = weekdayOf(date);
  const blocks: Block[] = [];

  for (const t of templates) {
    if (!t.active) continue;

    const occurs =
      t.recurrence.type === 'weekly'
        ? t.recurrence.days.includes(weekday)
        : t.recurrence.date === date;

    if (!occurs) continue;

    blocks.push({
      id: `${t.id}:${date}`,
      templateId: t.id,
      date,
      kind: t.kind,
      title: t.title,
      pillar: t.pillar,
      start: t.recurrence.start,
      end: t.recurrence.end,
      fixed: t.fixed,
      isFloor: t.isFloor,
      status: 'pending',
    });
  }

  blocks.sort((a, b) => a.start - b.start || a.end - b.end);
  return blocks;
}
