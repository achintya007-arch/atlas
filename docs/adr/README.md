# Architecture Decision Records

These ADRs preserve **why** Atlas is built the way it is. They are not a guide for
other developers — Atlas has one user. They exist so that future-me, wondering
"why did we do it this way?", finds the reasoning here instead of trying to
remember it.

Each record captures: the context at the time, the decision, the alternatives we
genuinely considered, why this one won, and the consequences we accepted.

All records below are **Accepted and frozen as of 2026-06-25** (Atlas v0.1
Foundation). The product philosophy they implement lives in
[`../CONSTITUTION.md`](../CONSTITUTION.md).

| # | Decision |
| --- | --- |
| [0001](./0001-constitution-first-development.md) | Constitution-first development |
| [0002](./0002-no-backend.md) | No backend |
| [0003](./0003-no-authentication.md) | No authentication |
| [0004](./0004-offline-first.md) | Offline-first architecture |
| [0005](./0005-data-sovereignty.md) | Data sovereignty (backup / restore) |
| [0006](./0006-pwa-first-distribution.md) | PWA-first distribution |
| [0007](./0007-pure-core-engine.md) | Pure core engine |
| [0008](./0008-ui-contains-no-business-logic.md) | UI contains no business logic |
| [0009](./0009-template-instance-completion.md) | Template → Instance → Completion |
| [0010](./0010-floor-philosophy.md) | The Floor philosophy |
| [0011](./0011-seasons.md) | Seasons |
| [0012](./0012-daily-close-as-primary-sensor.md) | The Daily Close as the primary sensor |
| [0013](./0013-execution-playbooks.md) | Execution layer — Playbooks |

## How to add a new ADR

Copy the structure of any record: **Status · Context · Decision · Alternatives
considered · Why this decision won · Consequences**. Never edit a frozen ADR to
change its decision — if a decision is reversed, write a new ADR that supersedes
it and link both ways. The history of our thinking is the point.
