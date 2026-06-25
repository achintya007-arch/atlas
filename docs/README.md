# Atlas Documentation

The documentation system for Atlas, built to last a decade without bloat. Two
kinds of document live here: **frozen** records that capture decisions and vision
(rarely or never edited), and **living** logs that accumulate as Atlas is used.

## Frozen — the reasoning (don't rewrite; supersede instead)

| Doc | Purpose |
| --- | --- |
| [FOUNDATION.md](./FOUNDATION.md) | Why Atlas exists. The immutable vision. Never changes after v1. |
| [CONSTITUTION.md](./CONSTITUTION.md) | The frozen product philosophy. Every decision is judged against it. |
| [adr/](./adr/) | Architecture Decision Records — the *why* behind every major frozen choice. |

## Living — updated as Atlas is used

| Doc | Purpose |
| --- | --- |
| [PRODUCT_PRINCIPLES.md](./PRODUCT_PRINCIPLES.md) | The concise UX/product rules, distilled from the Constitution. |
| [USER_MANUAL.md](./USER_MANUAL.md) | How Atlas is meant to fit into a day. |
| [ROADMAP.md](./ROADMAP.md) | High-level direction only. No task lists. |
| [FRICTION.md](./FRICTION.md) | Real annoyances found through daily use. The most important living doc. |
| [IDEAS.md](./IDEAS.md) | Ideas deliberately **not** implemented until usage proves them. |
| [DECISIONS.md](./DECISIONS.md) | Small day-to-day decisions too minor for an ADR. |
| [KNOWN_LIMITATIONS.md](./KNOWN_LIMITATIONS.md) | Trade-offs we consciously accept. |
| [CHANGELOG.md](./CHANGELOG.md) | Every released version: what changed, why, and the friction that drove it. |
| [RELEASE_CHECKLIST.md](./RELEASE_CHECKLIST.md) | The same gate before every production release. |

## Archive

[archive/](./archive/) holds material that has been superseded but is worth
keeping: `old-roadmaps/`, `superseded-ideas/`, `historical-notes/`. Move things
here instead of deleting them — the trail of how thinking changed is valuable.

## The flow that keeps this honest

```
FRICTION (real use)  →  IDEAS (maybe)  →  evidence  →  DECISION / ADR  →  CHANGELOG
```

Nothing graduates from IDEAS to built without a FRICTION entry justifying it.
That single rule is what keeps Atlas from growing features it doesn't need.
