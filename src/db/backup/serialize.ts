import {
  CURRENT_SCHEMA_VERSION,
  zExport,
  zSnapshot,
  type AtlasExport,
  type AtlasSnapshot,
} from './schema';
import { migrateToCurrent } from './migrate';

/**
 * Pure serialization boundary for Atlas backups. No Dexie, no DOM — so the most
 * trust-critical logic (validation + migration of an import) is fully unit
 * testable. The thin Dexie layer (`atlas-db.ts`) only reads tables into a
 * snapshot and writes a validated snapshot back.
 */

export function toExport(snapshot: AtlasSnapshot, now: number = Date.now()): AtlasExport {
  return {
    app: 'atlas',
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt: now,
    data: snapshot,
  };
}

export function serialize(snapshot: AtlasSnapshot, now?: number): string {
  return JSON.stringify(toExport(snapshot, now), null, 2);
}

export type ParseResult =
  | { readonly ok: true; readonly snapshot: AtlasSnapshot; readonly migratedFrom: number | null }
  | { readonly ok: false; readonly error: string };

/**
 * Validate and (if needed) migrate an exported JSON string into a snapshot ready
 * to write. Never throws for bad input — returns a typed failure so the UI can
 * refuse the import calmly instead of crashing.
 */
export function parseImport(text: string): ParseResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: 'Not valid JSON.' };
  }

  const envelope = zExport.safeParse(raw);
  if (!envelope.success) {
    return { ok: false, error: 'Not a recognizable Atlas backup file.' };
  }

  const fromVersion = envelope.data.schemaVersion;
  let migratedData: unknown;
  try {
    migratedData = migrateToCurrent(fromVersion, envelope.data.data).data;
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Migration failed.' };
  }

  const snapshot = zSnapshot.safeParse(migratedData);
  if (!snapshot.success) {
    return { ok: false, error: 'Backup failed validation after migration.' };
  }

  return {
    ok: true,
    snapshot: snapshot.data,
    migratedFrom: fromVersion < CURRENT_SCHEMA_VERSION ? fromVersion : null,
  };
}
