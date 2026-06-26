'use client';

import { useState } from 'react';
import { executionState } from '@/core';
import type { FloorStatus } from '@/core';
import type { Block } from '@/core/types';
import type { AtlasIntents } from '@/features/now/useNow';
import { Sheet } from '@/ui/Sheet';
import { rangeLabel, minutesToLabel } from '@/lib/format';

interface NextBlock {
  readonly title: string;
  readonly start: number;
}

/**
 * The execution screen. Atlas holds everything it can honestly hold so the user
 * carries nothing in their head: the goal and today's focus (rail), first-class
 * time, the genuinely-knowable next action (hero — never fabricated), the session
 * shape, factual context, and the natural handoff. Supporting detail rests until
 * summoned. Pure `executionState` decides what's shown; this renders it.
 */
export function BlockGuide({
  block,
  minute,
  next,
  floor,
  intents,
  onClose,
}: {
  block: Block;
  minute: number;
  next: NextBlock | null;
  floor: FloorStatus | null;
  intents: AtlasIntents;
  onClose: () => void;
}) {
  const s = executionState(block, minute);
  const g = s.guide;
  const done = block.status === 'done';

  const [objective, setObjectiveLocal] = useState(s.objective ?? '');
  const [notes, setNotesLocal] = useState(s.notes);
  const [showDetails, setShowDetails] = useState(false);

  const flushAndClose = () => {
    if (objective.trim() !== (s.objective ?? '')) void intents.setObjective(block.id, objective.trim());
    if (notes.trim() !== s.notes) void intents.setNotes(block.id, notes.trim());
    onClose();
  };

  // An open block (no knowable steps) with no focus yet: ask for the one thing
  // only the user can answer, rather than fabricate an instruction.
  const needsFocus = s.hasGuide && s.stepCount === 0 && !s.objective && !done;
  const focusLine = s.hero.kind === 'focus' || needsFocus ? null : s.objective;
  const contextNote =
    block.isFloor && floor
      ? !done && floor.done === floor.required - 1
        ? "Completes today's Floor"
        : "Part of today's Floor"
      : null;
  const handoff = g?.afterwards
    ? `Afterwards · ${g.afterwards}`
    : next
      ? `Then · ${next.title} at ${minutesToLabel(next.start)}`
      : null;

  return (
    <Sheet label={`Execute: ${block.title}`} onDismiss={flushAndClose}>
      <div style={{ minHeight: '78vh' }} className="flex flex-col">
        <div className="text-[11px] text-[var(--text-faint)]">
          {block.identity && <span>{block.identity}</span>}
          {block.identity && focusLine && <span className="mx-1.5 text-[var(--text-faint)]">→</span>}
          {focusLine && <span className="text-[var(--text-dim)]">{focusLine}</span>}
          {!block.identity && !focusLine && <span>{block.title}</span>}
        </div>

        <div className="mt-5">
          <div className="flex items-end justify-between">
            <div className="flex items-baseline gap-2">
              <span className="num text-[36px] leading-none text-[var(--text)]">{s.time.remaining}</span>
              <span className="etch">min left</span>
            </div>
            <span className="num text-[11px] text-[var(--text-faint)]">{rangeLabel(s.time.start, s.time.end)}</span>
          </div>
          <div className="relative mt-3 h-[14px]" aria-hidden>
            <div className="absolute inset-x-0 top-[6px] h-px bg-[var(--border)]" />
            <div className="absolute left-0 top-[6px] h-px bg-[var(--accent-dim)]" style={{ width: `${Math.round(s.time.progress * 100)}%` }} />
            <div
              className="absolute top-[1px] h-[12px] w-[2px] bg-[var(--accent)]"
              style={{ left: `calc(${Math.round(s.time.progress * 100)}% - 1px)` }}
            />
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-center py-8">
          <div
            className={`text-[11px] uppercase tracking-[0.18em] ${
              s.hero.kind === 'action' ? 'text-[var(--accent)]' : 'text-[var(--text-faint)]'
            }`}
          >
            {s.hero.kind === 'action' ? 'Now' : "Today's focus"}
          </div>
          {needsFocus ? (
            <input
              value={objective}
              onChange={(e) => setObjectiveLocal(e.target.value)}
              onBlur={() => void intents.setObjective(block.id, objective.trim())}
              autoFocus
              placeholder="What are you focused on?"
              className="mt-3 w-full border-none bg-transparent p-0 text-[28px] font-semibold leading-tight text-[var(--text)] placeholder:text-[var(--text-faint)] focus:outline-none"
            />
          ) : (
            <h1 className="mt-3 text-[30px] font-semibold leading-tight text-[var(--text)]">{s.hero.text}</h1>
          )}
          {s.hero.detail && <p className="mt-2 text-[15px] text-[var(--text-dim)]">{s.hero.detail}</p>}
          {contextNote && <p className="mt-4 text-[13px] text-[var(--accent)]">{contextNote}</p>}
        </div>

        {s.stepCount > 0 && (
          <div className="border-t border-[var(--border)] pt-4">
            <div className="flex items-end gap-[5px]" aria-hidden>
              {s.steps.map((st, i) => (
                <span
                  key={st.step.id}
                  className={`flex-1 ${
                    i === s.currentIndex
                      ? 'h-[14px] bg-[var(--accent)]'
                      : st.checked
                        ? 'h-[5px] bg-[var(--accent-dim)]'
                        : 'h-[5px] bg-[var(--border-strong)]'
                  }`}
                />
              ))}
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="etch">
                {s.currentStep ? `Step ${s.currentIndex + 1} / ${s.stepCount}` : `All ${s.stepCount} done`}
              </span>
              {s.nextStepTitle && <span className="etch">Next — {s.nextStepTitle}</span>}
            </div>
          </div>
        )}

        {handoff && <p className="mt-4 text-[12px] text-[var(--text-faint)]">{handoff}</p>}

        <button
          onClick={() => setShowDetails((v) => !v)}
          aria-expanded={showDetails}
          className="mt-4 min-h-[44px] self-start text-[13px] text-[var(--text-dim)]"
        >
          {showDetails ? 'Hide details' : 'Details'}
        </button>

        {showDetails && (
          <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
            {g?.purpose && <Detail label="Why">{g.purpose}</Detail>}
            {g?.definitionOfDone && <Detail label="Done when">{g.definitionOfDone}</Detail>}
            {g?.avoid && g.avoid.length > 0 && (
              <div>
                <DetailLabel>Avoid</DetailLabel>
                <ul className="mt-1 flex flex-col gap-1">
                  {g.avoid.map((a, i) => (
                    <li key={i} className="text-[14px] text-[var(--text-dim)]">— {a}</li>
                  ))}
                </ul>
              </div>
            )}
            {g?.resources && g.resources.length > 0 && (
              <div>
                <DetailLabel>Resources</DetailLabel>
                <ul className="mt-1 flex flex-col gap-1">
                  {g.resources.map((r) => (
                    <li key={r.id} className="text-[14px]">
                      {r.kind === 'link' ? (
                        <a href={r.value} target="_blank" rel="noreferrer" className="text-[var(--accent)] underline">
                          {r.label}
                        </a>
                      ) : (
                        <span className="text-[var(--text-dim)]">{r.label}: {r.value}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {!needsFocus && (
              <div>
                <DetailLabel>Today&apos;s focus</DetailLabel>
                <input
                  value={objective}
                  onChange={(e) => setObjectiveLocal(e.target.value)}
                  onBlur={() => void intents.setObjective(block.id, objective.trim())}
                  placeholder={g?.objective ?? 'What does done look like today?'}
                  className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg-raised)] px-3 py-3 text-[15px] text-[var(--text)] placeholder:text-[var(--text-faint)] focus:border-[var(--border-strong)]"
                />
              </div>
            )}
            <div>
              <DetailLabel>Notes</DetailLabel>
              <textarea
                value={notes}
                onChange={(e) => setNotesLocal(e.target.value)}
                onBlur={() => void intents.setNotes(block.id, notes.trim())}
                rows={2}
                placeholder="anything worth remembering"
                className="mt-1 w-full resize-none rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg-raised)] px-3 py-3 text-[15px] text-[var(--text)] placeholder:text-[var(--text-faint)] focus:border-[var(--border-strong)]"
              />
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center justify-between gap-3">
          <button onClick={flushAndClose} className="min-h-[44px] text-[14px] text-[var(--text-dim)]">
            Close
          </button>
          {done ? (
            <button
              onClick={() => void intents.reopen(block.id).then(onClose)}
              className="min-h-[44px] rounded-[var(--radius-sm)] px-5 text-[15px] text-[var(--text-dim)]"
            >
              Reopen
            </button>
          ) : s.currentStep ? (
            <div className="flex items-center gap-3">
              <button onClick={() => void intents.complete(block.id).then(onClose)} className="min-h-[44px] text-[13px] text-[var(--text-faint)]">
                Complete now
              </button>
              <button
                onClick={() => s.currentStep && void intents.toggleStep(block.id, s.currentStep.id)}
                className="tap-scale min-h-[44px] rounded-[var(--radius-sm)] bg-[var(--accent)] px-5 text-[15px] font-medium text-[var(--on-accent)]"
              >
                Mark done
              </button>
            </div>
          ) : (
            <button
              onClick={() => void intents.complete(block.id).then(onClose)}
              className="tap-scale min-h-[44px] rounded-[var(--radius-sm)] bg-[var(--accent)] px-6 text-[15px] font-medium text-[var(--on-accent)]"
            >
              Complete
            </button>
          )}
        </div>
      </div>
    </Sheet>
  );
}

function DetailLabel({ children }: { children: React.ReactNode }) {
  return <div className="text-[11px] uppercase tracking-[0.18em] text-[var(--text-faint)]">{children}</div>;
}
function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <DetailLabel>{label}</DetailLabel>
      <p className="mt-1 text-[14px] leading-relaxed text-[var(--text-dim)]">{children}</p>
    </div>
  );
}
