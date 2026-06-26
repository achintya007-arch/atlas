# ADR 0013: Execution layer — Playbooks

- **Status:** Accepted · 2026-06-26
- **Builds on:** [0007](./0007-pure-core-engine.md), [0009](./0009-template-instance-completion.md), [0005](./0005-data-sovereignty.md)

## Context

After living with Atlas, NOW answered "what should I do" and TODAY "where am I" —
but neither told me **how to succeed at the current block**. Opening "Gym" or
"Deep Work" still required thinking about what to actually do. The first real
friction entry (see [FRICTION.md](../FRICTION.md), 2026-06-25 era) motivated an
execution layer: every block should be a self-contained guide answering six
questions — why, exactly what, how I'm done, what to avoid, what's next, what I
need.

The risk: turning Atlas into a task manager, or into five domain-specific
"mini-apps" (a fitness app, a study app…) — exactly what the Constitution's audit
rejected.

## Decision

Add a fourth tier beside Template → Instance → Completion: the **Playbook** — a
reusable, **generic, life-agnostic** execution guide. Templates reference a
playbook by id; instances snapshot its content as a frozen `guide`; per-day values
(today's objective, step ticks, notes) live in a mutable `progress` on the
instance and freeze into the completion's existing `payload`.

The schema is **one generic shape for all kinds** — rich sections plus an ordered,
checkable `steps` list — with open `meta`/`ext` JSON bags the core stores and
validates but never interprets. New richness (e.g. structured gym sets/reps/weights
with progression) is a future **extension layer** writing to `ext`, not a fork of
the model. Versioning is **lean**: a `version` integer bumped on save and copied
into each snapshot; the snapshots themselves are the history.

## Alternatives considered

- **Per-kind typed schemas now** (gym/deep-work/class each bespoke). Rejected: the
  "five mini-apps" trap, and every new life domain (job, startup) would need new
  code — breaking "scales without architecture change."
- **Inline guide content on the Template.** Rejected: content is reusable across
  templates and independent of scheduling; inlining duplicates it and couples two
  concerns.
- **Instances reference the live playbook (no snapshot).** Rejected: editing a
  playbook would rewrite the guide of days already executed — the same retroactive
  bug [0009](./0009-template-instance-completion.md) forbids.
- **Full version history** (every edit kept, pinning, diffing). Rejected as
  premature: the instance snapshots already preserve what was executed; pinning can
  be added later without a redesign.

## Why this decision won

A single generic guide is the only shape that delivers "open block → know exactly
what to do" for *every* kind today **and** carries from Semester 7 into MS, a job,
and a startup with **zero new code** — a new domain is a new Playbook (data), not a
new schema. The `ext` bag means even genuinely structured needs (gym logging) bolt
on as an extension rather than forcing a model change. Snapshotting keeps history
honest; lean versioning keeps the machinery small. The whole layer is **additive
and optional** — guide-less blocks behave exactly as before — so it strengthens the
product without touching the frozen NOW/TODAY core.

## Consequences

**Positive**
- Blocks become self-contained execution guides; less thinking at the moment of doing.
- Generic + extensible: scales across life with no architecture change.
- Pure core extended (snapshot, executionState) and fully tested; UI stays logic-free.
- Backup/migration machinery ([0005](./0005-data-sovereignty.md)) absorbed the
  schema change as a clean v1→v2 migration.

**Costs**
- A new entity and a richer instance; a schema-version bump and a one-time backfill
  to link pre-existing templates to their guides.
- A basic authoring surface (the Playbook editor) to keep guides current.

**Risks & mitigations**
- *Risk:* the generic model proves too thin for a domain (e.g. gym progression).
  *Mitigation:* that is Phase B — an extension via `ext`, gated on real-usage
  evidence, not a fork. *Risk:* guides become clutter. *Mitigation:* every section
  is optional and the guide is a separate view, never forced onto NOW/TODAY.
