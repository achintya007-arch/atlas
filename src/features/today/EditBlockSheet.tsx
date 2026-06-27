'use client';

import { useState } from 'react';
import type { Block } from '@/core/types';
import type { AtlasIntents } from '@/features/now/useNow';
import { Sheet } from '@/ui/Sheet';

/**
 * Edit the day, impromptu. Add a one-off block, or retime / rename / remove an
 * existing one — today only. It dispatches the instance-level intents and decides
 * nothing itself. Times use the native time picker (offline, accessible).
 */
const toHHMM = (min: number): string =>
  `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

const toMin = (hhmm: string): number => {
  const [h, m] = hhmm.split(':').map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};

export function EditBlockSheet({
  mode,
  block,
  defaultStart,
  intents,
  onClose,
}: {
  mode: 'add' | 'edit';
  block?: Block | undefined;
  defaultStart: number;
  intents: AtlasIntents;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(block?.title ?? '');
  const [start, setStart] = useState(toHHMM(block?.start ?? Math.min(defaultStart, 1380)));
  const [end, setEnd] = useState(toHHMM(block?.end ?? Math.min((block?.start ?? defaultStart) + 60, 1439)));

  const startMin = toMin(start);
  const endMin = toMin(end);
  const valid = title.trim() !== '' && endMin > startMin;

  async function submit() {
    if (mode === 'add') {
      await intents.addBlock({ title: title.trim(), start: startMin, end: endMin });
    } else if (block) {
      await intents.updateBlock(block.id, { title: title.trim(), start: startMin, end: endMin });
    }
    onClose();
  }

  return (
    <Sheet label={mode === 'add' ? 'Add to today' : 'Edit block'} onDismiss={onClose}>
      <div className="text-[11px] uppercase tracking-[0.18em] text-[var(--text-faint)]">
        {mode === 'add' ? 'Add to today' : 'Edit block'}
      </div>

      <div className="mt-4">
        <label htmlFor="eb-title" className="mb-1 block text-[12px] text-[var(--text-dim)]">What</label>
        <input
          id="eb-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus={mode === 'add'}
          placeholder="e.g. Call home"
          className="w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg-raised)] px-3 py-3 text-[15px] text-[var(--text)] placeholder:text-[var(--text-faint)] focus:border-[var(--border-strong)]"
        />
      </div>

      <div className="mt-4 flex gap-3">
        <div className="flex-1">
          <label htmlFor="eb-start" className="mb-1 block text-[12px] text-[var(--text-dim)]">From</label>
          <input
            id="eb-start"
            type="time"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className="num w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg-raised)] px-3 py-3 text-[15px] text-[var(--text)] focus:border-[var(--border-strong)]"
          />
        </div>
        <div className="flex-1">
          <label htmlFor="eb-end" className="mb-1 block text-[12px] text-[var(--text-dim)]">To</label>
          <input
            id="eb-end"
            type="time"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            className="num w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg-raised)] px-3 py-3 text-[15px] text-[var(--text)] focus:border-[var(--border-strong)]"
          />
        </div>
      </div>

      {endMin <= startMin && <p className="mt-2 text-[12px] text-[var(--danger)]">End must be after start.</p>}

      <div className="mt-6 flex items-center justify-between">
        {mode === 'edit' && block ? (
          <button
            onClick={() => void intents.removeBlock(block.id).then(onClose)}
            className="min-h-[44px] text-[14px] text-[var(--danger)]"
          >
            Remove
          </button>
        ) : (
          <button onClick={onClose} className="min-h-[44px] text-[14px] text-[var(--text-dim)]">
            Cancel
          </button>
        )}
        <button
          disabled={!valid}
          onClick={() => void submit()}
          className="tap-scale min-h-[44px] rounded-[var(--radius-sm)] bg-[var(--accent)] px-6 text-[15px] font-medium text-[var(--on-accent)] disabled:opacity-40"
        >
          {mode === 'add' ? 'Add' : 'Save'}
        </button>
      </div>
    </Sheet>
  );
}
