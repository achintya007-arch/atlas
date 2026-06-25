# ADR 0011: Seasons

- **Status:** Accepted · frozen 2026-06-25

## Context

A Tuesday in a normal semester is not a Tuesday during finals, and neither is a
Tuesday while sick or on vacation. Life has phases, and the "right next move"
depends on which phase you are in. The wrong answer is to make the user
reconfigure the app whenever life shifts — reconfiguration is friction demanded at
exactly the moment (illness, crunch) when the user has the least energy for it.

## Decision

Atlas has **Seasons** — a global mode (`Semester · Exams · Crunch · Sick ·
Vacation · Recovery`) that reshapes the whole day in a single tap. The
load-bearing behaviour today is `collapseToFloor`: in `Sick` and `Recovery`, the
day collapses to only its Floor ([0010](./0010-floor-philosophy.md)), every
non-essential block silently steps aside, and resting becomes the explicitly
correct, guilt-free choice. Season behaviour is a small, fixed catalogue
(`seasonProfiles`) in the pure core.

## Alternatives considered

- **Settings/toggles the user adjusts per situation.** Rejected: that is
  configuration, demanded under duress, and contrary to "the OS adapts so I don't
  have to." Seasons are one tap, not a settings panel.
- **Automatic season detection** (infer exams from the calendar, illness from
  behaviour). Rejected for now: too clever, too error-prone, and a confidently-wrong
  auto-mode is worse than a one-tap manual switch. May revisit as a Growth-layer
  inference once there is data.
- **No seasons (one fixed mode).** Rejected: it would make Atlas an app, not an OS —
  unable to behave correctly during the predictable phases of a real life.

## Why this decision won

Seasons are the difference between an app and an operating system: the system
*knows life has phases* and reshapes itself for them with a single, low-energy
action. Pairing Seasons with the Floor solves the "how should it behave during
exams / illness / vacation?" questions structurally rather than with ad-hoc
features — during Sick, the same Floor machinery simply becomes the whole day.

## Consequences

**Positive**
- One tap adapts the entire system to a life phase; no reconfiguration under stress.
- Reuses the Floor — Sick/Recovery are "the day *is* its Floor," not new logic.
- Pure and testable: season reshaping is a function in `core/`.

**Costs**
- The season is manual state the user must set (and remember to unset). Acceptable —
  one deliberate tap at a phase boundary is not friction.

**Risks & mitigations**
- *Risk:* the user forgets to switch out of a season. *Mitigation:* the season is
  always visible in the header; richer behaviours (and possible inference) are
  deferred to the Growth layer rather than guessed now.
