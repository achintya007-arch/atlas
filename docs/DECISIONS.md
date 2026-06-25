# Decisions

Small, day-to-day product decisions that aren't architectural enough to deserve an
[ADR](./adr/) — wording, sizing, placement, minor behaviour. Each entry is one line
of *what* and one of *why*. Newest first.

> For major, frozen decisions (no backend, pure core, the Floor, etc.) see the
> [ADRs](./adr/). For accepted trade-offs, see [KNOWN_LIMITATIONS.md](./KNOWN_LIMITATIONS.md).

---

### 2026-06-25 — Added a NOW/TODAY view switch; hoisted `useNow` to a shell
Introduced `AtlasShell` holding a single `useNow`; NOW and TODAY are sibling
projections that share one loaded data source (instant switch, shared state, no
reload). NOW's UI and behaviour are unchanged — only its data source moved up one
level. **Why:** add the second view without duplicating the engine or reloading on
switch, while keeping the "one move" NOW screen intact.

### 2026-06-25 — Catch-up Yes/No enlarged to 44px thumb targets
The only sub-44px *actionable* controls; too small for confident one-handed phone
use. **Why:** phone-first; touch targets must meet the 44px minimum.

### 2026-06-25 — Daily Close commit button: "Seal the day" → "Save"
The one performative string, performed every night, and inconsistent with the plain
"Close the day" used elsewhere. **Why:** plain language ages well; clever copy
grates with daily repetition.

### 2026-06-25 — Removed framer-motion; motion is hand-rolled CSS
It existed only for a fade and a tap-scale, both trivially done in CSS, while adding
~35 kB to first-load. **Why:** avoid heavy libraries; no unnecessary animation;
faster start.

### 2026-06-25 — Header date built from local components, not `new Date(iso)`
`new Date('YYYY-MM-DD')` parses as UTC midnight and renders the wrong day in
timezones behind UTC. **Why:** a date that is ever wrong destroys trust in a daily
tool.

### 2026-06-25 — Re-enabled pinch-zoom; accessible dialog semantics added
Removed `user-scalable=no`; gave sheets `role="dialog"`, Escape-to-close, focus,
and labelled inputs. **Why:** blocking zoom is a WCAG failure; modals owe their
users real dialog behaviour.

### 2026-06-25 — Season chip shows capitalized label with a descriptive aria-label
Raw lowercase enum (`semester`) read as developer output. **Why:** plain, legible,
and screen-reader-friendly.

### 2026-06-25 — Catch-up affordance for passed blocks
A block whose time has passed can still be marked done via a single calm "Earlier:
X — did it happen?" prompt (Floor-first). **Why:** the Floor must be able to reflect
reality, or its honesty breaks. (Kept to one item — never a list.)

<!--
Template:

### YYYY-MM-DD — <short decision>
<what changed>. **Why:** <reason, ideally tied to a principle or a FRICTION entry>.
-->
