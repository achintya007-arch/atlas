import type { Block, Minutes, PlaybookSnapshot, PlaybookStep } from '@/core/types';

/**
 * The complete render model for the execution screen — a pure projection that
 * merges a block's frozen guide with its mutable progress and the current time.
 * The UI reads this and decides nothing.
 *
 * Honesty is built in: the hero is the genuinely-knowable next action (the current
 * step) when one exists; otherwise it falls back to today's focus, and only then to
 * the block's name. Atlas never fabricates a step it doesn't have.
 */
export interface ExecutionStep {
  readonly step: PlaybookStep;
  readonly checked: boolean;
}

export interface ExecutionTime {
  readonly start: Minutes;
  readonly end: Minutes;
  readonly elapsed: Minutes;
  readonly remaining: Minutes;
  /** 0..1 share of the block elapsed. */
  readonly progress: number;
}

export type HeroKind = 'action' | 'focus' | 'title';

export interface ExecutionHero {
  readonly kind: HeroKind;
  readonly text: string;
  /** Optional parameter for an action hero (e.g. a gym target). */
  readonly detail: string | null;
}

export interface ExecutionState {
  readonly hasGuide: boolean;
  readonly guide: PlaybookSnapshot | null;
  /** Resolved focus: today's objective override, else the playbook default. */
  readonly objective: string | null;
  readonly hero: ExecutionHero;
  readonly steps: readonly ExecutionStep[];
  readonly currentStep: PlaybookStep | null;
  /** Index of the current step, or `stepCount` when the sequence is complete. */
  readonly currentIndex: number;
  readonly stepCount: number;
  readonly checkedCount: number;
  readonly nextStepTitle: string | null;
  readonly notes: string;
  readonly time: ExecutionTime;
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

export function executionState(block: Block, now: Minutes): ExecutionState {
  const guide = block.guide ?? null;
  const progress = block.progress;
  const checked = new Set(progress?.checkedStepIds ?? []);

  const steps: ExecutionStep[] = (guide?.steps ?? []).map((step) => ({ step, checked: checked.has(step.id) }));
  const currentEntry = steps.find((s) => !s.checked) ?? null;
  const currentStep = currentEntry?.step ?? null;
  const currentIndex = currentStep ? steps.findIndex((s) => s.step.id === currentStep.id) : steps.length;
  const nextStep = currentStep ? steps[currentIndex + 1]?.step ?? null : null;
  const objective = progress?.objective ?? guide?.objective ?? null;

  const hero: ExecutionHero = currentStep
    ? { kind: 'action', text: currentStep.title, detail: currentStep.detail ?? null }
    : objective
      ? { kind: 'focus', text: objective, detail: null }
      : { kind: 'title', text: block.title, detail: null };

  const span = Math.max(0, block.end - block.start);
  const time: ExecutionTime = {
    start: block.start,
    end: block.end,
    elapsed: clamp(now - block.start, 0, span),
    remaining: Math.max(0, block.end - now),
    progress: span > 0 ? clamp((now - block.start) / span, 0, 1) : 0,
  };

  return {
    hasGuide: guide !== null,
    guide,
    objective,
    hero,
    steps,
    currentStep,
    currentIndex,
    stepCount: steps.length,
    checkedCount: steps.filter((s) => s.checked).length,
    nextStepTitle: nextStep?.title ?? null,
    notes: progress?.notes ?? '',
    time,
  };
}
