# ADR 0012: The Daily Close as the primary sensor

- **Status:** Accepted · frozen 2026-06-25

## Context

Atlas promises to "know me" — to learn energy patterns, consistency, and insights
like "you work best after football." But it also insists on minimal manual input
and "infer whenever possible." These two promises collide on a hard fact: **a model
can only learn from data it actually has, and Atlas (offline, no backend, no
sensors) can observe almost nothing on its own.** Its only signals are what the
user taps and when. Without *some* deliberate input, "Atlas knows me" is fiction.

## Decision

The **Daily Close is the one mandatory sensor**. Once a night, ~30 seconds: a
3-tap energy reading (`low / med / high`), one word for mood, and one line for what
landed. This single nightly stream is the entire price of the "knows me" promise —
every pattern Atlas ever discovers is computed from it (plus completion taps). It
is the *only* required input; everything else is inferred or not tracked. The Close
must stay tiny and may shrink as habits internalize, but it is never optional.

## Alternatives considered

- **Infer everything; ask for nothing.** Rejected: physically impossible offline —
  there is no sensor to infer energy or mood from. This promise cannot be kept
  without an input.
- **Track lots of things manually** (calories, water, steps, detailed sleep, mood
  sliders). Rejected: high-friction quantified-self logging dies within a month and
  produces data the user never acts on. The discipline is to track almost nothing.
- **A 5-point energy scale** for finer signal. Rejected: more granularity = more
  nightly thinking, in tension with "reduce thinking." Three taps is the sweet spot
  — enough signal for pattern detection, low enough to never become a chore.

## Why this decision won

The Close resolves the central contradiction by naming the deal honestly: 30
seconds a night *buys* the entire model-of-you. It is also the keystone ritual —
sealing the day gives even a bad day a clean ending (supporting "reduce guilt" and
"permission to rest"), and it is the source of nearly all longitudinal data at
near-zero friction. Foregrounding one tiny, durable input — and refusing all the
tempting high-friction ones — is what makes the long-term "Atlas knows me" promise
both possible and sustainable.

## Consequences

**Positive**
- Makes the "knows me" promise physically achievable, at minimal cost.
- One keystone habit yields energy/mood/consistency data *and* a calm daily ending.
- Keeps Atlas from drifting into an abandoned quantified-self tracker.

**Costs**
- It is a *required* daily action — the one thing Atlas insists on. If it ever grows
  into a chore, the design has failed and it must be cut back.

**Risks & mitigations**
- *Risk:* the Close is skipped, starving the model. *Mitigation:* it is deliberately
  ~30 seconds and is the single required ritual; the Growth layer (pattern
  detection, narrative) is what later rewards the habit, closing the loop.
- *Related:* the wording was deliberately plainened ("Seal the day" → "Save") in the
  365-day habit audit, because performative copy on a nightly action ages badly.
