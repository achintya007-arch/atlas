# Changelog

Every released version of Atlas. Follows [Keep a Changelog](https://keepachangelog.com)
and [Semantic Versioning](https://semver.org). Each entry records **what changed**,
**why**, and — where applicable — **the user friction that motivated it** (linked
from [FRICTION.md](./FRICTION.md)).

This is single-user software; "release" means a production deploy of Atlas to the
phone, not a public package.

## [0.3.0] — 2026-06-26 — "The Instrument" visual language

### Changed (presentation only — no logic touched)
- A cohesive visual identity: Atlas now reads like a precision instrument, not a
  productivity app. Petrol-metal canvas (`#161A20`), **gold (`#E0B36A`) as the single
  live/now signal** (muted emerald reserved strictly for "done"), Space Grotesk +
  JetBrains Mono (every numeric is a tabular readout), calibrated time and session
  tracks, and hairline structure instead of cards.
- Applied across the execution screen, NOW, and TODAY; the Close and sheets inherit
  the system through shared tokens.

### Why
Architecturally Atlas was excellent but felt like "a well-built productivity app."
Instruments are trust objects — calibration, readouts, and luminance-encoded state
make information read as *measured*, not typed. The unit of design became the
unanswered question, not the pixel. Engine, offline-first, accessibility, and all
42 tests preserved.

## [0.2.0] — 2026-06-26 — The execution experience

### Added / changed
- **The execution screen.** Tapping a block now opens a calm, information-dense
  execution surface — not a document. It answers, without searching: the goal &
  today's focus (rail), first-class time (start–end · remaining · progress), the
  honestly-knowable next action (hero), the session shape, factual context (Floor),
  and the natural handoff (afterwards / next block).
- **Honesty-aware hero.** The current step is the hero only where Atlas genuinely
  knows the sequence (Gym). For open work (Deep Work) it never fabricates a step:
  today's focus is the hero, and when unset it asks for the one thing only you can
  answer.
- **Archetypes.** Gym is a guided sequence; Relationship and Class are posture /
  capture (the focus is the hero, no checklist). Guide-less blocks are unchanged.
- **Main Goal on every block.** The long-term identity is snapshotted onto each
  instance so the rail can show it honestly.
- Execution layer (Playbooks) — see [ADR 0013](./adr/0013-execution-playbooks.md).

### Why
Atlas felt "cheap" because it behaved like software that waits for you to think.
The execution screen carries everything Atlas can honestly carry — and nothing it
can't — leaving only the thinking that is uniquely yours. (The Atlas Principle.)

### Friction that motivated it
[FRICTION.md](./FRICTION.md) — "tapping a block felt like opening a document."

## [0.1.1] — 2026-06-25 — TODAY view

### Added
- **TODAY view** — a second, calm projection of the day's generated instances in
  chronological order: per-block state (done / skipped / current / missed /
  upcoming), Floor indicators, and tap-to-mark Done / Skip / Undo. NOW stays the
  default screen; a small NOW/TODAY switch sits at the top.
- **`projectDay`** — a pure engine function that classifies each block's place in
  the day's timeline. TODAY is a projection of the existing engine, not a new
  scheduler.

### Why
The first friction from real use: NOW correctly answers "what should I do right
now?" but gave no sense of *where I am in the day*, which blocked building trust in
the schedule. TODAY answers "where am I in today's journey?" Both views reuse the
same generated instances and the same completion intents — no duplicated logic.

### Friction that motivated it
[FRICTION.md](./FRICTION.md) — 2026-06-25.

## [0.1.0] — 2026-06-25 — Foundation

The first complete, daily-usable Atlas. Philosophy and architecture frozen.

### Added
- **The Now engine** — the pure `resolveNow` function answering "what is the best
  next move?" (current/next block, prescription vs. suggestion, calm "behind"
  recovery, day progress).
- **The Floor** — every day has a minimum successful day; success is defined even
  on bad/sick/exam days.
- **The Daily Close** — the one mandatory sensor: a ~30-second nightly energy +
  mood + "what landed" entry.
- **Seasons** — one-tap global modes (Semester/Exams/Crunch/Sick/Vacation/Recovery);
  Sick and Recovery collapse the day to its Floor.
- **Template → Instance → Completion** — reusable templates generate immutable
  daily instances; completions are historical facts.
- **Catch-up** — a passed block can still be marked done, so the Floor stays honest.
- **Data sovereignty** — versioned JSON export, validated import with an automatic
  pre-overwrite safety backup, and a forward-only migration runner.
- **Offline-first PWA** — installable, standalone, full offline shell; no backend,
  no auth, no network dependency.

### Why
To remove daily decision fatigue by always having a good next move — including when
the plan has already broken — while keeping the user's data private, portable, and
durable for years. The full reasoning is in the [ADRs](./adr/).

### Polish (pre-release, from the readiness + habit audits)
- Removed `framer-motion` in favour of hand-rolled CSS motion (first-load JS
  190 kB → 155 kB). See [DECISIONS.md](./DECISIONS.md).
- Fixed a timezone bug in the header date; re-enabled pinch-zoom; added accessible
  dialog semantics (role, Escape, labelled inputs).
- Plain-language pass: the Daily Close commit button "Seal the day" → "Save".
- Enlarged the catch-up Yes/No controls to 44px thumb targets.

### Known limitations
See [KNOWN_LIMITATIONS.md](./KNOWN_LIMITATIONS.md) — notably: no cloud sync,
per-device databases, and manual backup, all consciously accepted.

<!--
Template for the next entry:

## [x.y.z] — YYYY-MM-DD — <short name>
### Added / Changed / Fixed / Removed
- ...
### Why
- <what changed and the reason>
### Friction that motivated it
- <link to the FRICTION.md entry, if any>
-->
