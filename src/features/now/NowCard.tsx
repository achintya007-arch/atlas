'use client';

import type { NowState } from '@/core';
import { rangeLabel, minutesToLabel } from '@/lib/format';
import { PILLAR_LABEL } from '@/ui/pillar';

interface Props {
  readonly now: NowState;
  readonly onComplete: (id: string) => void;
  readonly onSkip: (id: string) => void;
  readonly onOpenGuide: (id: string) => void;
}

/**
 * The one-move surface. It shows exactly one thing — never a list. Every state
 * (prescription, open time, recovery, catch-up) comes straight from NowState; the
 * card decides nothing. Motion is a single CSS fade, replayed on change via `key`.
 */
export function NowCard({ now, onComplete, onSkip, onOpenGuide }: Props) {
  const { current, next, mode, catchUp } = now;

  return (
    <div key={current?.id ?? 'open'} className="atlas-fade-in flex flex-col gap-4">
      {current ? (
        <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-raised)] p-6">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[var(--text-faint)]">
            <span className={mode === 'prescription' ? 'text-[var(--accent)]' : undefined}>
              {mode === 'prescription' ? 'Now' : 'Suggested'}
            </span>
            <span aria-hidden>·</span>
            <span>{PILLAR_LABEL[current.pillar]}</span>
          </div>

          <h1 className="mt-3 text-[28px] font-semibold leading-tight text-[var(--text)]">
            {current.title}
          </h1>
          <p className="num mt-1 text-[13px] text-[var(--text-dim)]">{rangeLabel(current.start, current.end)}</p>

          {current.guide && (
            <button
              onClick={() => onOpenGuide(current.id)}
              className="mt-3 min-h-[44px] text-[14px] text-[var(--accent)]"
            >
              View guide →
            </button>
          )}

          <div className="mt-6 flex items-center gap-3">
            <button
              onClick={() => onComplete(current.id)}
              className="tap-scale rounded-[var(--radius-sm)] bg-[var(--accent)] px-5 py-3 text-[15px] font-medium text-[var(--on-accent)]"
            >
              Done
            </button>
            <button
              onClick={() => onSkip(current.id)}
              className="rounded-[var(--radius-sm)] px-4 py-3 text-[14px] text-[var(--text-dim)] hover:text-[var(--text)]"
            >
              Not today
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-[var(--radius)] border border-dashed border-[var(--border)] bg-transparent p-6">
          <div className="text-[11px] uppercase tracking-[0.18em] text-[var(--text-faint)]">Open time</div>
          <h1 className="mt-3 text-[24px] font-semibold leading-tight text-[var(--text)]">Yours to choose.</h1>
          {next ? (
            <p className="mt-2 text-[13px] text-[var(--text-dim)]">
              Next: {next.title} at <span className="num">{minutesToLabel(next.start)}</span>
            </p>
          ) : (
            <p className="mt-2 text-[13px] text-[var(--text-dim)]">Nothing scheduled ahead today.</p>
          )}
        </div>
      )}

      {current && next && (
        <p className="text-[12px] text-[var(--text-faint)]">
          Next: {next.title} · <span className="num">{minutesToLabel(next.start)}</span>
        </p>
      )}

      {!current && catchUp && (
        <div className="flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--border)] px-4 py-3">
          <span className="text-[13px] text-[var(--text-dim)]">
            Earlier: {catchUp.title} — did it happen?
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onComplete(catchUp.id)}
              className="tap-scale inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[8px] px-3 text-[14px] font-medium text-[var(--accent)]"
            >
              Yes
            </button>
            <button
              onClick={() => onSkip(catchUp.id)}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[8px] px-3 text-[14px] text-[var(--text-faint)] hover:text-[var(--text-dim)]"
            >
              No
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
