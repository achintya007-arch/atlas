'use client';

import { useState } from 'react';
import type { DailyClose as DailyCloseRecord, Energy, ISODate } from '@/core/types';
import { Sheet } from '@/ui/Sheet';

interface Props {
  readonly date: ISODate;
  readonly existing: boolean;
  readonly onSave: (close: DailyCloseRecord) => void;
  readonly onDismiss: () => void;
}

const ENERGY: ReadonlyArray<{ value: Energy; label: string }> = [
  { value: 'low', label: 'Low' },
  { value: 'med', label: 'Steady' },
  { value: 'high', label: 'High' },
];

/**
 * The Daily Close — the one mandatory sensor. ~30 seconds: a 3-tap energy read,
 * one word, one line. Deliberately tiny; it is the price of "Atlas knows me",
 * and it must never grow into a chore.
 */
export function DailyClose({ date, existing, onSave, onDismiss }: Props) {
  const [energy, setEnergy] = useState<Energy | null>(null);
  const [mood, setMood] = useState('');
  const [landed, setLanded] = useState('');

  const canSave = energy !== null;

  return (
    <Sheet label="Close the day" onDismiss={onDismiss}>
      <div className="text-[11px] uppercase tracking-[0.18em] text-[var(--text-faint)]">
        {existing ? 'Update the close' : 'Close the day'}
      </div>
      <h2 className="mt-2 text-[20px] font-semibold text-[var(--text)]">How did today land?</h2>

      <div className="mt-5">
        <div className="mb-2 text-[12px] text-[var(--text-dim)]">Energy</div>
        <div className="grid grid-cols-3 gap-2">
          {ENERGY.map((e) => (
            <button
              key={e.value}
              onClick={() => setEnergy(e.value)}
              aria-pressed={energy === e.value}
              className={`rounded-[var(--radius-sm)] border px-3 py-3 text-[14px] transition-colors ${
                energy === e.value
                  ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--text)]'
                  : 'border-[var(--border)] text-[var(--text-dim)]'
              }`}
            >
              {e.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="close-mood" className="mb-2 block text-[12px] text-[var(--text-dim)]">
          A word for it
        </label>
        <input
          id="close-mood"
          value={mood}
          onChange={(e) => setMood(e.target.value.slice(0, 24))}
          placeholder="e.g. focused"
          className="w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg-raised)] px-3 py-3 text-[15px] text-[var(--text)] placeholder:text-[var(--text-faint)] focus:border-[var(--border-strong)]"
        />
      </div>

      <div className="mt-4">
        <label htmlFor="close-landed" className="mb-2 block text-[12px] text-[var(--text-dim)]">
          What landed
        </label>
        <input
          id="close-landed"
          value={landed}
          onChange={(e) => setLanded(e.target.value.slice(0, 120))}
          placeholder="the one thing worth remembering"
          className="w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg-raised)] px-3 py-3 text-[15px] text-[var(--text)] placeholder:text-[var(--text-faint)] focus:border-[var(--border-strong)]"
        />
      </div>

      <div className="mt-6 flex items-center justify-between">
        <button onClick={onDismiss} className="text-[14px] text-[var(--text-dim)] hover:text-[var(--text)]">
          Later
        </button>
        <button
          disabled={!canSave}
          onClick={() =>
            energy && onSave({ date, energy, mood: mood.trim(), landed: landed.trim(), closedAt: Date.now() })
          }
          className="tap-scale rounded-[var(--radius-sm)] bg-[var(--accent)] px-5 py-3 text-[15px] font-medium text-[var(--on-accent)] disabled:opacity-40"
        >
          Save
        </button>
      </div>
    </Sheet>
  );
}
