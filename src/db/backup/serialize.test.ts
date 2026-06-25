import { describe, expect, it } from 'vitest';
import { parseImport, serialize, toExport } from './serialize';
import { CURRENT_SCHEMA_VERSION, type AtlasSnapshot } from './schema';

const snapshot: AtlasSnapshot = {
  templates: [
    {
      id: 'gym-push',
      kind: 'gym',
      title: 'Push Day',
      pillar: 'health',
      recurrence: { type: 'weekly', days: [1, 4], start: 1080, end: 1140 },
      fixed: true,
      isFloor: true,
      active: true,
    },
  ],
  instances: [
    {
      id: 'gym-push:2026-06-25',
      templateId: 'gym-push',
      date: '2026-06-25',
      kind: 'gym',
      title: 'Push Day',
      pillar: 'health',
      start: 1080,
      end: 1140,
      fixed: true,
      isFloor: true,
      status: 'done',
    },
  ],
  completions: [
    { id: 'c1', instanceId: 'gym-push:2026-06-25', date: '2026-06-25', completedAt: 1750000000000 },
  ],
  closes: [
    { date: '2026-06-25', energy: 'high', mood: 'strong', landed: 'Hit push day', closedAt: 1750000000000 },
  ],
  settings: { id: 'singleton', currentSeason: 'semester', createdAt: 1750000000000 },
};

describe('backup serialize / parseImport', () => {
  it('round-trips a snapshot losslessly', () => {
    const json = serialize(snapshot);
    const parsed = parseImport(json);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.snapshot).toEqual(snapshot);
      expect(parsed.migratedFrom).toBeNull();
    }
  });

  it('stamps the current schema version and app marker', () => {
    const exported = toExport(snapshot);
    expect(exported.app).toBe('atlas');
    expect(exported.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
  });

  it('refuses non-JSON without throwing', () => {
    expect(parseImport('}{ not json')).toEqual({ ok: false, error: 'Not valid JSON.' });
  });

  it('refuses a file that is valid JSON but not an Atlas backup', () => {
    const r = parseImport(JSON.stringify({ hello: 'world' }));
    expect(r.ok).toBe(false);
  });

  it('refuses a backup from a newer, unsupported Atlas', () => {
    const future = JSON.stringify({
      app: 'atlas',
      schemaVersion: CURRENT_SCHEMA_VERSION + 1,
      exportedAt: Date.now(),
      data: snapshot,
    });
    const r = parseImport(future);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/newer Atlas/);
  });

  it('rejects structurally corrupt data (bad minutes) calmly', () => {
    const corrupt = JSON.parse(serialize(snapshot)) as { data: { instances: Array<{ start: number }> } };
    corrupt.data.instances[0]!.start = 9999; // out of 0..1439 range
    const r = parseImport(JSON.stringify(corrupt));
    expect(r.ok).toBe(false);
  });
});
