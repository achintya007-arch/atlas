# ADR 0001: Constitution-first development

- **Status:** Accepted · frozen 2026-06-25
- **Supersedes:** —

## Context

Atlas began as a brief that kept changing. Over several deep design passes the
product was repeatedly re-challenged, reframed, and nearly rebuilt — "what should
I do right now?" became "a model of me," which became a set of psychological
principles, which became a fight over wording. Each pass improved the thinking,
but the same questions kept reopening. Left unchecked, that loop never ends: a
single-user passion project can be redesigned forever and shipped never.

We needed a way to stop debating philosophy and start building, without losing
the hard-won reasoning.

## Decision

Freeze the product philosophy into a single canonical document —
[`CONSTITUTION.md`](../../CONSTITUTION.md) — and from that point evaluate every
future decision *against* it rather than reopening it. "Optimize code, not
philosophy." Architecture serves the Constitution; when a proposal conflicts with
it, the proposal is wrong, not the Constitution.

## Alternatives considered

- **Keep iterating organically.** Let the philosophy evolve as we build. Rejected:
  this is exactly the loop that prevents shipping, and it lets late, local
  decisions quietly contradict early, foundational ones.
- **No explicit philosophy; let the code speak.** Rejected: the *reasoning* is the
  most valuable and most perishable asset. Code records what; it does not record
  why. In two years the "why" would be gone.
- **A loose set of principles, non-binding.** Rejected: non-binding principles get
  ignored under pressure. The value comes from the bindingness — the right to say
  "no, that violates principle 6."

## Why this decision won

A solo, multi-year project's biggest risk is not a bad decision — it is the
*re-litigation* of settled decisions and the slow drift of contradictions. A
frozen Constitution converts philosophy from a recurring cost into a fixed asset.
It also gives a single, fast test for any future feature ("what decision does this
help me make? does it violate the Constitution?"), which itself reduces decision
fatigue — the very thing Atlas exists to fight.

## Consequences

**Positive**
- Debate stops; building starts. Every later decision has a reference to check against.
- Contradictions are caught early ("calm vs honesty", "know me vs never ask").
- The reasoning survives independently of memory and of the code.

**Costs**
- Up-front rigidity. Changing the philosophy now requires a deliberate, explicit act.

**Risks & mitigations**
- *Risk:* the Constitution becomes stale or wrong. *Mitigation:* it can be amended
  — but only by writing the change down, never by silent drift. Reversals are new
  ADRs that supersede old ones, preserving the trail.
