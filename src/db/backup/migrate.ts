import { CURRENT_SCHEMA_VERSION, type AtlasExport } from './schema';

/**
 * Forward-only schema migrations for exported files. An export made by an older
 * version of Atlas must be upgradable to today's shape before it is imported —
 * this is what lets my data move across years and machines without loss.
 *
 * Each migration takes the raw `data` of version N and returns the `data` of
 * version N+1. They run in sequence. Today there is only v1, so the registry is
 * empty; the machinery exists so that adding v2 later is a one-line change, not
 * a redesign.
 */
type Migration = (data: unknown) => unknown;

const MIGRATIONS: Record<number, Migration> = {
  // v1 → v2: the execution layer added Playbooks. Old exports have none; the new
  // instance/template fields (playbookId/guide/progress) are all optional, so the
  // only change needed is an empty playbooks collection.
  1: (data) => ({ ...(data as Record<string, unknown>), playbooks: [] }),
};

export interface MigrationResult {
  readonly data: unknown;
  readonly from: number;
  readonly to: number;
}

export function migrateToCurrent(fromVersion: number, data: unknown): MigrationResult {
  if (fromVersion > CURRENT_SCHEMA_VERSION) {
    throw new RangeError(
      `Export is from a newer Atlas (v${fromVersion}) than this build supports (v${CURRENT_SCHEMA_VERSION}). Update Atlas before importing.`,
    );
  }

  let current = data;
  for (let v = fromVersion; v < CURRENT_SCHEMA_VERSION; v += 1) {
    const step = MIGRATIONS[v];
    if (!step) throw new Error(`Missing migration from schema v${v} to v${v + 1}.`);
    current = step(current);
  }

  return { data: current, from: fromVersion, to: CURRENT_SCHEMA_VERSION };
}
