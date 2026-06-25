# Changelog

Every released version of Atlas. Follows [Keep a Changelog](https://keepachangelog.com)
and [Semantic Versioning](https://semver.org). Each entry records **what changed**,
**why**, and — where applicable — **the user friction that motivated it** (linked
from [FRICTION.md](./FRICTION.md)).

This is single-user software; "release" means a production deploy of Atlas to the
phone, not a public package.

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
