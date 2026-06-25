import type { Block, DailyClose, ISODate, Season } from '@/core/types';
import { generateInstances } from '@/core';
import { db, type Completion, type Settings } from '@/db/atlas-db';
import { SEMESTER7_TEMPLATES } from '@/db/seed/semester7';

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

/** Seed the very first run. Idempotent — only writes when the DB is empty. */
export async function seedIfEmpty(): Promise<void> {
  if ((await db().templates.count()) === 0) {
    await db().templates.bulkAdd([...SEMESTER7_TEMPLATES]);
  }
  await settings();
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
  const existing = await db().instances.where('date').equals(date).toArray();
  if (existing.length > 0) return existing;

  const templates = await db().templates.toArray();
  const generated = generateInstances(templates, date);
  if (generated.length > 0) await db().instances.bulkAdd(generated);
  return generated;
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
