# ADR 0010: The Floor philosophy

- **Status:** Accepted · frozen 2026-06-25

## Context

Most productivity systems treat every item as equal, so a day where you do 4 of 9
things *feels like failure* even if you did the 4 that mattered. For a tool whose
first law is "reduce guilt," that is fatal: rigid, all-or-nothing systems become
guilt machines and get abandoned within weeks. Real life deviates daily — bad
sleep, illness, exams, a hard day — and the system must hold up precisely then.

## Decision

Every day has a **Floor**: the minimum set of things that, if done, make the day a
success — no matter what else happened. Hitting the Floor *is* a successful day,
even during exams, illness, or burnout. Crucially, the Floor is **metadata on a
block** (`isFloor`), not a separate subsystem — evaluating it is a pure filter
(`evaluateFloor`), never a new entity. The Floor defines success *quietly*; it is a
safety net, never shown as a checklist to juggle.

## Alternatives considered

- **All items equal (no Floor).** Rejected: produces phantom failure on imperfect
  days and offers no graceful recovery path.
- **A separate "Floor" data structure / module.** Rejected as over-engineering —
  the Floor is a *concept*, expressible as a flag on existing blocks. A subsystem
  would add complexity to an app whose first principle is reducing it.
- **Streak-based minimums.** Rejected (see [0012](./0012-daily-close-as-primary-sensor.md)
  and the Constitution): streaks punish a single miss and drive abandonment;
  consistency-over-streaks is the chosen frame.

## Why this decision won

The Floor is one concept that answers four hard psychological questions at once —
bad day, overwhelm, sickness, exams — by always providing a defined, achievable
"minimum successful day." It is the structural mechanism behind "recovery over
perfection" and "there is always a next move": it guarantees that even a wrecked
day has a reachable definition of success, which is what keeps the user from
quitting after one bad stretch. Modeling it as a flag (not a subsystem) keeps the
implementation honest to "choose simplicity over features."

## Consequences

**Positive**
- Every day has an attainable success condition; guilt has no foothold.
- Seasons ([0011](./0011-seasons.md)) can collapse a day *to* the Floor in one move.
- Trivial implementation: a boolean on blocks + a pure filter.

**Costs**
- The Floor's accuracy depends on being able to record reality — including blocks
  whose time has passed. (This drove the "catch-up" affordance so the Floor never
  silently under-reports.)

**Risks & mitigations**
- *Risk:* the Floor is set too high and itself becomes a source of pressure.
  *Mitigation:* the Floor is user-defined data (templates flagged `isFloor`) and can
  be kept deliberately small; the design intent is "the least that still counts."
