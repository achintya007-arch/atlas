import type { Block, ISODate, Playbook, Template } from '@/core/types';
import { weekdayOf } from '@/core/time/date';
import { snapshotPlaybook } from '@/core/playbook/snapshotPlaybook';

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
 *
 * When a template references a playbook, the block snapshots that playbook's
 * content as a frozen `guide`. A missing playbook is handled gracefully (no
 * guide) so generation never fails on a dangling reference.
 */
export function generateInstances(
  templates: readonly Template[],
  playbooks: readonly Playbook[],
  date: ISODate,
): Block[] {
  const weekday = weekdayOf(date);
  const playbookById = new Map(playbooks.map((p) => [p.id, p]));
  const blocks: Block[] = [];

  for (const t of templates) {
    if (!t.active) continue;

    const occurs =
      t.recurrence.type === 'weekly'
        ? t.recurrence.days.includes(weekday)
        : t.recurrence.date === date;

    if (!occurs) continue;

    const base: Block = {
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
    };

    const withIdentity = t.identity ? { ...base, identity: t.identity } : base;
    const playbook = t.playbookId ? playbookById.get(t.playbookId) : undefined;
    blocks.push(
      playbook ? { ...withIdentity, playbookId: playbook.id, guide: snapshotPlaybook(playbook) } : withIdentity,
    );
  }

  blocks.sort((a, b) => a.start - b.start || a.end - b.end);
  return blocks;
}
