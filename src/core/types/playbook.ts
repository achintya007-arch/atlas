/**
 * Playbooks — the execution layer. A Playbook is the reusable, generic "how to
 * succeed at this block" guide: the six questions (why, exactly what, how I'm
 * done, what to avoid, what's next, what I need). It is deliberately
 * domain-agnostic — gym, deep work, a class, and a future "investor pitch" all use
 * the same shape — so Atlas scales from university to career with zero new code.
 *
 * Extensibility without schema change: `meta` and `ext` are open JSON bags the
 * core stores, snapshots, and validates but NEVER interprets. A future domain
 * module (e.g. structured gym logging) writes `ext.gym = {...}`; the engine neither
 * knows nor cares. That is how new richness is added as an extension layer rather
 * than by forking this model.
 */

/** Any value expressible as JSON — the type of all open extension data. */
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | readonly JsonValue[]
  | { readonly [key: string]: JsonValue };

export type JsonObject = Readonly<Record<string, JsonValue>>;

export type ResourceKind = 'link' | 'material' | 'location' | 'note';

export interface Resource {
  readonly id: string;
  readonly label: string;
  readonly kind: ResourceKind;
  readonly value: string;
  readonly ext?: JsonObject | undefined;
}

export interface PlaybookStep {
  readonly id: string;
  readonly title: string;
  readonly detail?: string | undefined;
  /** Whether this step can be ticked during execution. Defaults to checkable. */
  readonly checkable?: boolean | undefined;
  readonly meta?: JsonObject | undefined;
  readonly ext?: JsonObject | undefined;
}

/**
 * The reusable content of a guide — the part that is snapshotted into instances.
 * Every section is optional except `steps`, so a playbook can be as small as a
 * single checklist or as rich as a full protocol.
 */
export interface PlaybookContent {
  readonly title: string;
  readonly purpose?: string | undefined; // Q1 — why am I doing this
  readonly objective?: string | undefined; // default objective; an instance may override per-day
  readonly steps: readonly PlaybookStep[]; // Q2 — exactly what to do
  readonly definitionOfDone?: string | undefined; // Q3 — how I know I'm finished
  readonly avoid?: readonly string[] | undefined; // Q4 — what to avoid
  readonly afterwards?: string | undefined; // Q5 — what happens after
  readonly resources?: readonly Resource[] | undefined; // Q6 — what I need
  readonly notes?: string | undefined;
  readonly meta?: JsonObject | undefined;
  readonly ext?: JsonObject | undefined;
}

/** A stored, reusable, versioned guide. */
export interface Playbook extends PlaybookContent {
  readonly id: string;
  /** Bumped on each save. Copied into instance snapshots so a day knows its version. */
  readonly version: number;
  readonly updatedAt: number;
}

/** A frozen copy of a playbook's content at the moment a day was generated. */
export interface PlaybookSnapshot extends PlaybookContent {
  readonly playbookId: string;
  readonly version: number;
}

/** The mutable, instance-specific execution state — frozen into the completion. */
export interface BlockProgress {
  readonly objective?: string | undefined; // today's objective (overrides the playbook default)
  readonly checkedStepIds: readonly string[];
  readonly notes?: string | undefined;
  /** Per-step instance values (e.g. a future gym layer's logged weights) — open. */
  readonly values?: JsonObject | undefined;
  readonly ext?: JsonObject | undefined;
}
