import type { Block, BlockKind, BlockProgress, DailyClose, ISODate, Minutes, Pillar, Playbook, Season } from '@/core/types';
import { generateInstances, snapshotPlaybook } from '@/core';
import { db, type Completion, type Settings } from '@/db/atlas-db';
import { SEMESTER7_TEMPLATES } from '@/db/seed/semester7';
import { SEED_PLAYBOOKS, DEFAULT_PLAYBOOK_BY_KIND } from '@/db/seed/playbooks';

/**
 * The application layer. It composes the pure engine (`core`) with storage (`db`)
 * and exposes *intents* to the UI. No screen ever computes "what is current" or
 * "is the Floor met" — that always comes from `core`. The UI renders state and
 * calls these functions; nothing more.
 */

const SINGLETON: Settings['id'] = 'singleton';

async function settings(): Promise<Settings> {
  const existing = await db().settings.get(SINGLETON);
  if (existing) return existing;
  const created: Settings = { id: SINGLETON, currentSeason: 'semester', createdAt: Date.now() };
  await db().settings.put(created);
  return created;
}

/** Seed the very first run. Idempotent — only writes when each store is empty. */
export async function seedIfEmpty(): Promise<void> {
  if ((await db().playbooks.count()) === 0) {
    await db().playbooks.bulkAdd([...SEED_PLAYBOOKS]);
  }
  if ((await db().templates.count()) === 0) {
    await db().templates.bulkAdd([...SEMESTER7_TEMPLATES]);
  } else {
    await backfillTemplatePlaybooks();
  }
  await settings();
}

/**
 * One-time heal for data created before the execution layer: link existing
 * templates to their default guide by kind. Idempotent — only touches templates
 * that have no `playbookId` yet, never overriding a chosen one.
 */
async function backfillTemplatePlaybooks(): Promise<void> {
  const templates = await db().templates.toArray();
  const fixes = templates.flatMap((t) => {
    const fallback = DEFAULT_PLAYBOOK_BY_KIND[t.kind];
    return t.playbookId === undefined && fallback ? [{ ...t, playbookId: fallback }] : [];
  });
  if (fixes.length > 0) await db().templates.bulkPut(fixes);
}

export async function getSeason(): Promise<Season> {
  return (await settings()).currentSeason;
}

export async function setSeason(season: Season): Promise<void> {
  const s = await settings();
  await db().settings.put({ ...s, currentSeason: season });
}

/**
 * Materialize today's blocks once, then persist them so status changes survive.
 * Generation is idempotent; we only write the day the first time it is opened.
 */
export async function ensureDay(date: ISODate): Promise<Block[]> {
  const [templates, playbooks] = await Promise.all([db().templates.toArray(), db().playbooks.toArray()]);
  const existing = await db().instances.where('date').equals(date).toArray();
  if (existing.length > 0) return healGuides(existing, templates, playbooks);

  const generated = generateInstances(templates, playbooks, date);
  if (generated.length > 0) await db().instances.bulkAdd(generated);
  return generated;
}

/**
 * Attach a guide to still-pending instances whose template gained a playbook after
 * the day was generated (e.g. right after the execution-layer update). This only
 * adds reference content — it never alters status or completions, so history stays
 * intact. Resolved blocks are left exactly as they were.
 */
async function healGuides(
  existing: Block[],
  templates: readonly { id: string; playbookId?: string | undefined }[],
  playbooks: readonly Playbook[],
): Promise<Block[]> {
  const playbookByTemplate = new Map(templates.map((t) => [t.id, t.playbookId]));
  const playbookById = new Map(playbooks.map((p) => [p.id, p]));

  const healed = existing.map((b) => {
    if (b.guide || b.status !== 'pending') return b;
    const pb = playbookByTemplate.get(b.templateId);
    const playbook = pb ? playbookById.get(pb) : undefined;
    return playbook ? { ...b, playbookId: playbook.id, guide: snapshotPlaybook(playbook) } : b;
  });

  const changed = healed.filter((b, i) => b !== existing[i]);
  if (changed.length > 0) await db().instances.bulkPut(changed);
  return healed;
}

// ── Playbooks (reusable execution guides) ────────────────────────────────────

export async function getPlaybooks(): Promise<Playbook[]> {
  return db().playbooks.toArray();
}

export async function getPlaybook(id: string): Promise<Playbook | undefined> {
  return db().playbooks.get(id);
}

/** Create or update a playbook, bumping its version and timestamp. */
export async function savePlaybook(playbook: Playbook): Promise<void> {
  const existing = await db().playbooks.get(playbook.id);
  await db().playbooks.put({
    ...playbook,
    version: (existing?.version ?? 0) + 1,
    updatedAt: Date.now(),
  });
}

// ── Block progress (instance-specific execution state) ───────────────────────

/** Apply a change to a block's mutable progress. The guide stays frozen. */
async function updateProgress(id: string, change: (p: BlockProgress) => BlockProgress): Promise<void> {
  const block = await db().instances.get(id);
  if (!block) return;
  const current: BlockProgress = block.progress ?? { checkedStepIds: [] };
  await db().instances.update(id, { progress: change(current) } as Partial<Block>);
}

export async function setObjective(id: string, objective: string): Promise<void> {
  await updateProgress(id, (p) => ({ ...p, objective }));
}

export async function setNotes(id: string, notes: string): Promise<void> {
  await updateProgress(id, (p) => ({ ...p, notes }));
}

export async function toggleStep(id: string, stepId: string): Promise<void> {
  await updateProgress(id, (p) => {
    const checked = new Set(p.checkedStepIds);
    if (checked.has(stepId)) checked.delete(stepId);
    else checked.add(stepId);
    return { ...p, checkedStepIds: [...checked] };
  });
}

async function setStatus(id: string, status: Block['status']): Promise<void> {
  await db().instances.update(id, { status } as Partial<Block>);
}

/** Complete a block. The completion is an immutable historical fact. */
export async function completeBlock(id: string): Promise<void> {
  const block = await db().instances.get(id);
  // Guard against double-taps creating duplicate completion records.
  if (!block || block.status === 'done') return;
  await db().transaction('rw', db().instances, db().completions, async () => {
    await setStatus(id, 'done');
    const completion: Completion = {
      id: `${id}#${Date.now()}`,
      instanceId: id,
      date: block.date,
      completedAt: Date.now(),
      // Freeze the final execution state into the immutable record.
      ...(block.progress ? { payload: block.progress } : {}),
    };
    await db().completions.put(completion);
  });
}

export async function skipBlock(id: string): Promise<void> {
  await setStatus(id, 'skipped');
}

/**
 * One-tap override: I always keep control. Reopening a block returns it to
 * pending and removes its completion records — Atlas learns from me, never the
 * other way around.
 */
export async function reopenBlock(id: string): Promise<void> {
  await db().transaction('rw', db().instances, db().completions, async () => {
    await setStatus(id, 'pending');
    await db().completions.where('instanceId').equals(id).delete();
  });
}

// ── Editing the day (impromptu, today only) ─────────────────────────────────
// These mutate today's instances directly. They never touch templates, so an
// ad-hoc change adjusts only today; tomorrow still regenerates from the routine.

export interface NewBlock {
  readonly title: string;
  readonly start: Minutes;
  readonly end: Minutes;
  readonly kind?: BlockKind;
  readonly pillar?: Pillar;
  readonly isFloor?: boolean;
}

/** Add a one-off block to a day. Not linked to a template, so it never recurs. */
export async function addBlock(date: ISODate, b: NewBlock): Promise<void> {
  const id = `adhoc:${crypto.randomUUID()}:${date}`;
  const block: Block = {
    id,
    templateId: id,
    date,
    kind: b.kind ?? 'buffer',
    title: b.title,
    pillar: b.pillar ?? 'mind',
    start: b.start,
    end: b.end,
    fixed: false,
    isFloor: b.isFloor ?? false,
    status: 'pending',
  };
  await db().instances.add(block);
}

/** Retime or rename a block for today. The guide (if any) is left untouched. */
export async function updateBlock(
  id: string,
  changes: { title?: string; start?: Minutes; end?: Minutes },
): Promise<void> {
  await db().instances.update(id, changes as Partial<Block>);
}

/** Remove a block from today, along with any completion it accrued. */
export async function removeBlock(id: string): Promise<void> {
  await db().transaction('rw', db().instances, db().completions, async () => {
    await db().instances.delete(id);
    await db().completions.where('instanceId').equals(id).delete();
  });
}

// ── The Daily Close (the one mandatory sensor) ───────────────────────────────

export async function getClose(date: ISODate): Promise<DailyClose | undefined> {
  return db().closes.get(date);
}

export async function saveClose(close: DailyClose): Promise<void> {
  await db().closes.put(close);
}

// ── Data sovereignty passthrough (Slice 0 engine) ────────────────────────────

export async function exportJSON(): Promise<string> {
  return db().exportJSON();
}

export async function importJSON(
  text: string,
): Promise<{ ok: true; migratedFrom: number | null } | { ok: false; error: string }> {
  return db().importJSON(text);
}
