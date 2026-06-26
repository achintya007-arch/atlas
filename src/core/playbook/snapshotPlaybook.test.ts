import { describe, expect, it } from 'vitest';
import { snapshotPlaybook } from './snapshotPlaybook';
import { playbook } from '@/core/test/factories';

describe('snapshotPlaybook', () => {
  it('copies content and carries the playbook id and version', () => {
    const pb = playbook({ id: 'pb1', version: 2, title: 'Push Day', objective: 'Hit all reps' });
    const snap = snapshotPlaybook(pb);
    expect(snap.playbookId).toBe('pb1');
    expect(snap.version).toBe(2);
    expect(snap.title).toBe('Push Day');
    expect(snap.objective).toBe('Hit all reps');
    expect('updatedAt' in snap).toBe(false);
  });

  it('is a deep copy — mutating the source later cannot change a snapshot', () => {
    const steps = [{ id: 's1', title: 'Bench' }];
    const pb = playbook({ id: 'pb1', steps });
    const snap = snapshotPlaybook(pb);

    // Mutate the original source array/object after snapshotting.
    steps.push({ id: 's2', title: 'Sneaked in' });
    (steps[0] as { title: string }).title = 'Changed';

    expect(snap.steps).toHaveLength(1);
    expect(snap.steps[0]?.title).toBe('Bench');
  });
});
