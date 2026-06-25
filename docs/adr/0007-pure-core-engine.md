# ADR 0007: Pure core engine

- **Status:** Accepted · frozen 2026-06-25

## Context

Atlas must still be maintainable and trustworthy in five years — across framework
churn (React, Next, Tailwind versions will all change), across refactors, and
across the addition of the entire Growth layer (pattern detection, memory,
narrative). The single most important behaviour — "what is the best next move?" —
must be correct, fast, and testable, and must not rot as the UI evolves.

## Decision

The heart of Atlas lives in `src/core/` as a **pure domain engine**: plain
functions over plain data, with **zero imports of React, Dexie, the DOM, or the
system clock**. `resolveNow`, `generateInstances`, `evaluateFloor`, season logic,
and all domain types live here. Time is passed *in* as a value; the engine never
reads `Date.now()` itself. Storage and rendering are adapters that sit *around* the
core, never inside it.

## Alternatives considered

- **Logic inside React components/hooks.** The default React approach. Rejected:
  it couples the rules to the rendering lifecycle, makes them hard to test, and ties
  the most durable part of the app to the most fashion-driven (the UI framework).
- **Logic inside the Dexie/storage layer.** Rejected: it couples rules to the
  persistence mechanism; swapping storage or testing rules would drag IndexedDB
  along.
- **A class-based domain model with injected services.** Rejected as over-built for
  this scale — pure functions over plain data are simpler, faster, and trivially
  testable without mocks.

## Why this decision won

Purity is what buys longevity. Because `core/` depends on nothing, it runs in a
plain Node test environment with zero setup, is deterministic (time is an
argument), executes in well under a millisecond, and is immune to framework
churn — if we replaced Next/React tomorrow, the engine would move unchanged. The
"best next move" being a pure function of `(blocks, now, season)` is the technical
expression of the product's soul, and keeping it pure keeps that soul testable and
honest.

## Consequences

**Positive**
- Fully unit-tested behaviour with no mocks; fast, deterministic tests.
- Framework-independent and refactor-safe; ages across years of dependency churn.
- The rules live in one obvious place, not scattered through the UI.

**Costs**
- Requires discipline: an adapter layer (`db/`, `lib/`) must translate between the
  pure core and the impure world, which is slightly more code than inlining.

**Risks & mitigations**
- *Risk:* convenience tempts a future change to import React/Dexie into `core/`.
  *Mitigation:* this is a frozen, bright-line rule (and is enforced socially by the
  Constitution and these ADRs); a violation is a bug, not a shortcut.
