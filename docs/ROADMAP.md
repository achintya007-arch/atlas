# Roadmap

High-level direction only. **No task lists. No implementation plans.** Those live
in commits and (when they earn it) in ADRs. This file answers one question: *what
broad direction is Atlas heading, and what gates the next step?*

The build sequence is frozen in [CONSTITUTION.md](./CONSTITUTION.md): the
**Foundation** ships first; the **Growth** layer emerges only from real usage data.

## Now — v0.1 Foundation (shipped, frozen)

The spine: the Now engine, the Floor, the Daily Close, Seasons, rolling
consistency, offline-first PWA, and full data sovereignty. The current phase is
**not building** — it is *living with Atlas* and letting [FRICTION.md](./FRICTION.md)
accumulate real evidence.

## Direction — the Growth layer (gated on usage)

These are directions, not commitments. Each one **cannot** be built until the
Daily Close has fed it months of real data, and none ships without a FRICTION
entry justifying it. Listed roughly in dependency order:

- **Pattern memory** — surfacing observations grounded in evidence ("you tend to
  skip Monday gym", "you work better after football").
- **Narrative** — perspective over time ("a year ago you weighed…"), for meaning,
  not analytics.
- **Reflection surfaces** — weekly/monthly mirrors that arise contextually rather
  than as a tab.
- **Advisor mode** — Atlas earning the right to gently push, only after it has the
  data to back a claim (mirror → observer → advisor).

## Not on the roadmap

Anything that violates the Constitution: a backend, accounts, multi-user,
configurability for its own sake, engagement mechanics, or features without
evidence. If a direction here ever conflicts with the Constitution, the Constitution
wins and the direction is dropped.

## How direction changes

When a direction is genuinely revisited, the old version moves to
[archive/old-roadmaps/](./archive/old-roadmaps/) with a date, so the evolution of
intent is preserved rather than overwritten.
