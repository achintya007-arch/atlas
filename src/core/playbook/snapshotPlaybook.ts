import type { Playbook, PlaybookSnapshot } from '@/core/types';

/**
 * Freeze a playbook's content into an instance snapshot. A deep copy, so later
 * edits to the source playbook never reach back and rewrite a day already
 * generated against it (the content equivalent of ADR 0009). The `version` is
 * carried along so any instance can report which playbook version produced it.
 */
export function snapshotPlaybook(playbook: Playbook): PlaybookSnapshot {
  const { id, version, updatedAt: _updatedAt, ...content } = playbook;
  return structuredClone({ ...content, playbookId: id, version });
}
