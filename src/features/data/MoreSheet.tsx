'use client';

import { useRef, useState } from 'react';
import type { Season } from '@/core/types';
import { todayISO } from '@/lib/clock';
import { exportJSON, importJSON } from '@/lib/atlas/dayService';
import { Sheet } from '@/ui/Sheet';
import type { HomeLayout } from '@/features/home/Home';

interface Props {
  readonly season: Season;
  readonly layout: HomeLayout;
  readonly onLayout: (l: HomeLayout) => void;
  readonly onSeason: (s: Season) => void;
  readonly onImported: () => void;
  readonly onEditGuides: () => void;
  readonly onDismiss: () => void;
}

const SEASONS: ReadonlyArray<{ value: Season; label: string }> = [
  { value: 'semester', label: 'Semester' },
  { value: 'exams', label: 'Exams' },
  { value: 'crunch', label: 'Crunch' },
  { value: 'sick', label: 'Sick' },
  { value: 'vacation', label: 'Vacation' },
  { value: 'recovery', label: 'Recovery' },
];

/** Season switching + data sovereignty. Pure dispatch — no decisions here. */
export function MoreSheet({ season, layout, onLayout, onSeason, onImported, onEditGuides, onDismiss }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState<string | null>(null);

  async function handleExport() {
    const text = await exportJSON();
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `atlas-backup-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNote('Backup downloaded.');
  }

  async function handleImportFile(file: File) {
    const result = await importJSON(await file.text());
    if (result.ok) {
      setNote(result.migratedFrom ? `Restored (upgraded from v${result.migratedFrom}).` : 'Restored.');
      onImported();
    } else {
      setNote(`Import refused: ${result.error}`);
    }
  }

  return (
    <Sheet label="Season and data" onDismiss={onDismiss}>
      <div className="text-[11px] uppercase tracking-[0.18em] text-[var(--text-faint)]">Home layout</div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {(['cluster', 'dial', 'deck'] as HomeLayout[]).map((l) => (
          <button
            key={l}
            onClick={() => onLayout(l)}
            aria-pressed={layout === l}
            className={`min-h-[44px] rounded-[var(--radius-sm)] border px-2 text-[13px] capitalize ${
              layout === l ? 'border-[var(--accent)] text-[var(--text)]' : 'border-[var(--border)] text-[var(--text-dim)]'
            }`}
          >
            {l === 'deck' ? 'Deck' : l}
          </button>
        ))}
      </div>

      <div className="mt-6 text-[11px] uppercase tracking-[0.18em] text-[var(--text-faint)]">Season</div>
      <div className="mt-3 grid grid-cols-3 gap-2">
          {SEASONS.map((s) => (
            <button
              key={s.value}
              onClick={() => onSeason(s.value)}
              aria-pressed={season === s.value}
              className={`rounded-[var(--radius-sm)] border px-3 py-2.5 text-[13px] transition-colors ${
                season === s.value
                  ? 'border-[var(--accent)] text-[var(--text)]'
                  : 'border-[var(--border)] text-[var(--text-dim)]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="mt-6 text-[11px] uppercase tracking-[0.18em] text-[var(--text-faint)]">Guides</div>
        <button
          onClick={onEditGuides}
          className="mt-3 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--border)] px-4 text-left text-[14px] text-[var(--text)]"
        >
          Edit execution guides
        </button>

        <div className="mt-6 text-[11px] uppercase tracking-[0.18em] text-[var(--text-faint)]">Your data</div>
        <div className="mt-3 flex gap-2">
          <button
            onClick={handleExport}
            className="flex-1 rounded-[var(--radius-sm)] border border-[var(--border)] px-4 py-3 text-[14px] text-[var(--text)]"
          >
            Export backup
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="flex-1 rounded-[var(--radius-sm)] border border-[var(--border)] px-4 py-3 text-[14px] text-[var(--text)]"
          >
            Import backup
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleImportFile(f);
              e.target.value = '';
            }}
          />
        </div>

        <p className="mt-4 text-[12px] leading-relaxed text-[var(--text-dim)]">
          {note ?? 'Atlas is yours and works fully offline. A backup is a single file you can move to any device.'}
        </p>

        <div className="mt-5 flex justify-end">
          <button onClick={onDismiss} className="text-[14px] text-[var(--text-dim)] hover:text-[var(--text)]">
            Done
          </button>
        </div>
    </Sheet>
  );
}
