import Dexie, { type EntityTable } from 'dexie';
import type { Block, DailyClose, Playbook, Template } from '@/core/types';
import type { Season } from '@/core/types';
import { CURRENT_SCHEMA_VERSION, type AtlasSnapshot } from './backup/schema';
import { parseImport, serialize } from './backup/serialize';

/** A completion is an immutable historical fact recorded against an instance. */
export interface Completion {
  readonly id: string;
  readonly instanceId: string;
  readonly date: string;
  readonly completedAt: number;
  readonly payload?: unknown;
}

/** Singleton app settings. The current Season lives here. */
export interface Settings {
  readonly id: 'singleton';
  readonly currentSeason: Season;
  readonly createdAt: number;
}

/** A local pre-overwrite safety copy, taken automatically before every import. */
export interface BackupRow {
  readonly id?: number;
  readonly createdAt: number;
  readonly reason: string;
  readonly json: string;
}

/**
 * The Atlas database. Dexie is the only place IndexedDB is touched; everything
 * above it speaks in plain domain objects. This class is also the boundary that
 * adapts persisted storage to the pure `core` engine.
 */
export class AtlasDB extends Dexie {
  templates!: EntityTable<Template, 'id'>;
  playbooks!: EntityTable<Playbook, 'id'>;
  instances!: EntityTable<Block, 'id'>;
  completions!: EntityTable<Completion, 'id'>;
  closes!: EntityTable<DailyClose, 'date'>;
  settings!: EntityTable<Settings, 'id'>;
  backups!: EntityTable<BackupRow, 'id'>;

  constructor() {
    super('atlas');
    // Dexie version is kept in lockstep with the backup schema version. Bumping to
    // 2 adds the `playbooks` store; existing data is preserved and the new
    // instance/template fields are optional, so no upgrade function is needed.
    this.version(CURRENT_SCHEMA_VERSION).stores({
      templates: 'id, kind, active',
      playbooks: 'id, version',
      instances: 'id, date, templateId, status',
      completions: 'id, instanceId, date',
      closes: 'date',
      settings: 'id',
      backups: '++id, createdAt',
    });
  }

  /** Read the entire database into a plain snapshot. */
  async snapshot(): Promise<AtlasSnapshot> {
    const [templates, playbooks, instances, completions, closes, settings] = await Promise.all([
      this.templates.toArray(),
      this.playbooks.toArray(),
      this.instances.toArray(),
      this.completions.toArray(),
      this.closes.toArray(),
      this.settings.get('singleton'),
    ]);
    return { templates, playbooks, instances, completions, closes, settings: settings ?? null };
  }

  /** Export everything to a single versioned JSON string — the file that is mine. */
  async exportJSON(): Promise<string> {
    return serialize(await this.snapshot());
  }

  /**
   * Validate, migrate, and import a backup — replacing all data. A safety copy of
   * the *current* data is taken first, so an import can never be the thing that
   * loses my history. Returns the result so the UI can confirm or refuse calmly.
   */
  async importJSON(text: string): Promise<{ ok: true; migratedFrom: number | null } | { ok: false; error: string }> {
    const parsed = parseImport(text);
    if (!parsed.ok) return { ok: false, error: parsed.error };

    const safety = await this.exportJSON();
    const { templates, playbooks, instances, completions, closes, settings } = parsed.snapshot;

    await this.transaction(
      'rw',
      [this.templates, this.playbooks, this.instances, this.completions, this.closes, this.settings, this.backups],
      async () => {
        await this.backups.add({ createdAt: Date.now(), reason: 'pre-import', json: safety });
        await Promise.all([
          this.templates.clear(),
          this.playbooks.clear(),
          this.instances.clear(),
          this.completions.clear(),
          this.closes.clear(),
          this.settings.clear(),
        ]);
        await Promise.all([
          this.templates.bulkAdd(templates),
          this.playbooks.bulkAdd(playbooks),
          this.instances.bulkAdd(instances),
          this.completions.bulkAdd(completions),
          this.closes.bulkAdd(closes),
          settings ? this.settings.put(settings) : Promise.resolve(),
        ]);
      },
    );

    return { ok: true, migratedFrom: parsed.migratedFrom };
  }
}

let _db: AtlasDB | null = null;

/** Lazily construct the singleton DB. Never instantiated during SSR. */
export function db(): AtlasDB {
  if (typeof indexedDB === 'undefined') {
    throw new Error('AtlasDB requires IndexedDB (browser only).');
  }
  _db ??= new AtlasDB();
  return _db;
}
