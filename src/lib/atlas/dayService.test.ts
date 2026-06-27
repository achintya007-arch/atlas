import 'fake-indexeddb/auto';
import { afterEach, describe, expect, it } from 'vitest';
import {
  addBlock,
  completeBlock,
  ensureDay,
  getPlaybook,
  removeBlock,
  savePlaybook,
  seedIfEmpty,
  setObjective,
  toggleStep,
  updateBlock,
} from './dayService';
import { db } from '@/db/atlas-db';
import { executionState } from '@/core';
import type { BlockProgress } from '@/core/types';

const TODAY = '2026-06-25'; // Thursday — has Deep Work, classes, etc.

afterEach(async () => {
  // Clear stores (keep the connection open) so each test starts from empty.
  await Promise.all([
    db().templates.clear(),
    db().playbooks.clear(),
    db().instances.clear(),
    db().completions.clear(),
    db().closes.clear(),
    db().settings.clear(),
    db().backups.clear(),
  ]);
});

describe('dayService — execution layer flow', () => {
  it('seeds playbooks and attaches a frozen guide to a guided block', async () => {
    await seedIfEmpty();
    const blocks = await ensureDay(TODAY);

    // Deep Work carries a guide but no fabricated steps (it is an open block).
    const deepWork = blocks.find((b) => b.templateId === 'deepwork');
    expect(deepWork?.playbookId).toBe('pb-deepwork');
    expect(deepWork?.guide?.title).toBe('Deep Work');
    expect(deepWork?.guide?.steps.length).toBe(0);

    // Gym is a real sequence — it carries steps.
    const gym = blocks.find((b) => b.templateId === 'gym');
    expect((gym?.guide?.steps.length ?? 0)).toBeGreaterThan(0);

    // Guide-less kinds stay guide-less.
    const guitar = blocks.find((b) => b.templateId === 'guitar');
    expect(guitar?.guide).toBeUndefined();
  });

  it('records objective + step ticks, and freezes progress into the completion', async () => {
    await seedIfEmpty();
    const blocks = await ensureDay(TODAY);
    const gym = blocks.find((b) => b.templateId === 'gym');
    if (!gym) throw new Error('expected a gym block');
    const firstStep = gym.guide?.steps[0]?.id ?? '';

    await setObjective(gym.id, 'Ship the parser');
    await toggleStep(gym.id, firstStep);

    const updated = await db().instances.get(gym.id);
    const state = executionState(updated!, 600);
    expect(state.objective).toBe('Ship the parser');
    expect(state.checkedCount).toBe(1);

    await completeBlock(gym.id);
    const completion = (await db().completions.where('instanceId').equals(gym.id).toArray())[0];
    const payload = completion?.payload as BlockProgress;
    expect(payload.objective).toBe('Ship the parser');
    expect(payload.checkedStepIds).toContain(firstStep);
  });

  it('produces an honest hero per archetype from the seeded guides', async () => {
    await seedIfEmpty();
    const blocks = await ensureDay(TODAY);
    const find = (tid: string) => blocks.find((b) => b.templateId === tid)!;

    // Gym is a real sequence → the current exercise is the hero.
    expect(executionState(find('gym'), 1090).hero.kind).toBe('action');

    // Deep Work is open with no focus set → no fabricated step; falls to the block
    // name, and the screen prompts for today's focus.
    expect(executionState(find('deepwork'), 1000).hero.kind).toBe('title');

    // Relationship is a posture → the focus is the hero, not a checklist item.
    const rel = executionState(find('relationship'), 1210).hero;
    expect(rel.kind).toBe('focus');
    expect(rel.text).toMatch(/present/i);

    // Class is capture → the focus ("capture the one key idea") is the hero.
    expect(executionState(find('cls-crypto-thu'), 610).hero.kind).toBe('focus');
  });

  it('edits the day impromptu: add, retime/rename, and remove a block', async () => {
    await seedIfEmpty();
    await ensureDay(TODAY);

    await addBlock(TODAY, { title: 'Call home', start: 1290, end: 1320 });
    const added = (await ensureDay(TODAY)).find((b) => b.title === 'Call home');
    expect(added).toBeTruthy();
    expect(added!.start).toBe(1290);
    expect(added!.templateId.startsWith('adhoc:')).toBe(true);

    await updateBlock(added!.id, { title: 'Call mom', start: 1300, end: 1335 });
    const edited = await db().instances.get(added!.id);
    expect(edited!.title).toBe('Call mom');
    expect(edited!.start).toBe(1300);

    await removeBlock(added!.id);
    expect(await db().instances.get(added!.id)).toBeUndefined();
  });

  it('bumps version on save and round-trips playbooks through export/import', async () => {
    await seedIfEmpty();
    const before = await getPlaybook('pb-gym');
    await savePlaybook({ ...before!, objective: 'New objective' });
    const after = await getPlaybook('pb-gym');
    expect(after?.version).toBe((before?.version ?? 0) + 1);
    expect(after?.objective).toBe('New objective');

    const json = await db().exportJSON();
    const result = await db().importJSON(json);
    expect(result.ok).toBe(true);
    const restored = await getPlaybook('pb-gym');
    expect(restored?.objective).toBe('New objective');
  });
});
