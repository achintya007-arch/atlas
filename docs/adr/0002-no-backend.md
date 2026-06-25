# ADR 0002: No backend

- **Status:** Accepted · frozen 2026-06-25

## Context

Atlas has exactly one user and will never have another. Its data is a personal
schedule, weight log, reflections, and the private record of a life. The instinct
for any "app" is to add a server — for sync, backup, and "real" data storage. We
deliberately questioned that instinct.

## Decision

Atlas has **no backend**. No server, no database service, no cloud, no Firebase,
no Supabase. All logic runs on the device; all data lives in the browser's
IndexedDB. The application is a static front-end that happens to be a complete
operating system.

## Alternatives considered

- **A thin backend for sync + backup.** The conventional choice. Rejected: it
  introduces servers to run, costs to pay, an auth system to build (see
  [0003](./0003-no-authentication.md)), uptime to worry about, and a privacy
  surface for deeply personal data — all to serve a single user who carries one
  primary device.
- **A local-first sync engine (e.g. CRDTs + a relay).** Powerful, but enormous
  complexity for a one-user, mostly-one-device life. Sync is a problem we do not
  have yet; building for it now is speculative over-engineering.
- **Backend "just in case" we grow.** Rejected outright — Atlas is explicitly not a
  commercial product and will never have a second user. Designing for users who
  will never exist is the most expensive kind of waste.

## Why this decision won

Every promise Atlas makes — instant, calm, private, durable for five years —
is *easier* to keep without a backend, not harder. No network means no spinners,
no outages, no latency, no breach surface, no recurring cost, and no operational
burden on a student. The data is more private and more durable in your own
IndexedDB + exportable file than on someone else's server. Removing the backend
removes an entire category of failure.

## Consequences

**Positive**
- Zero infrastructure, zero cost, zero ops, maximal privacy.
- Forces genuine offline-first ([0004](./0004-offline-first.md)) — there is nothing
  to fall back on.
- The whole product is copyable, zippable, and self-contained.

**Costs**
- No automatic cross-device sync. Multi-device is a manual export/import today.
- Durability depends on the browser's storage — which is why backup is a launch
  requirement, not an afterthought (see [0005](./0005-data-sovereignty.md)).

**Risks & mitigations**
- *Risk:* IndexedDB eviction loses data. *Mitigation:* data sovereignty / backup
  ([0005](./0005-data-sovereignty.md)) is mandatory, not optional.
- *Risk:* future genuine need for sync. *Mitigation:* the pure core + snapshot
  export model means a sync layer could be added later *below* the app without
  touching the engine — but only when the need is real.
