# ADR 0008: UI contains no business logic

- **Status:** Accepted · frozen 2026-06-25

## Context

This is the companion to the pure core ([0007](./0007-pure-core-engine.md)). Even
with a pure engine, business logic tends to leak into UI components — a quick
"if the block is past, dim it" here, a "compute the floor count" there — until the
rules are smeared across the screens and the engine is bypassed. Over years, that
is how a clean architecture rots.

## Decision

**The UI never contains business logic.** Every decision originates in the core
engine. React components only (a) render state and (b) dispatch user intent. An
application layer — `src/lib/atlas/dayService.ts` plus the `useNow` hook —
composes the pure core with storage and exposes *intents* (`complete`, `skip`,
`reopen`, `changeSeason`, `close`). Components call those intents and render the
resulting `NowState`. They compute nothing that constitutes a rule. (Pure
*formatting* — minutes to "6:00 PM" — is rendering, not a decision, and is allowed.)

## Alternatives considered

- **Pragmatic leakage — small bits of logic in components.** The path of least
  resistance. Rejected: "small bits" is how the smear starts; the boundary only
  holds if it is absolute.
- **A heavier state-management library (Redux, etc.) as the logic home.** Rejected
  as over-engineering for a single-user app — the pure core + a thin hook is
  enough, and adding a framework would itself be logic-bearing ceremony.
- **Let hooks own the rules.** Rejected: hooks are React-bound; rules belong in the
  framework-independent core ([0007](./0007-pure-core-engine.md)). The hook is glue,
  not brain.

## Why this decision won

A strict, one-directional flow — *engine decides → app layer orchestrates → UI
renders and dispatches* — is what makes the system comprehensible at a glance and
safe to change. When all decisions live in one tested place, the UI can be
restyled, replaced, or thrown away without touching correctness. It also keeps the
engine honest: if a screen needs a decision, the decision must be added to the
engine (and tested), not hacked into the view.

## Consequences

**Positive**
- The UI is disposable and restylable without risking behaviour.
- One source of truth for every rule; no hunting through components for logic.
- New screens are cheap: they consume existing state and intents.

**Costs**
- Some indirection: a new behaviour means touching the core/app layer, not just the
  component. This is the cost of the boundary, and it is worth paying.

**Risks & mitigations**
- *Risk:* a future "just this once" calculation in a component. *Mitigation:* the
  rule is bright-line and frozen; reviewers (future-me) treat UI-resident logic as a
  defect to be pushed down into the engine.
