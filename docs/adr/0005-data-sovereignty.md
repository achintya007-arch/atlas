# ADR 0005: Data sovereignty (backup / restore)

- **Status:** Accepted · frozen 2026-06-25

## Context

With no backend ([0002](./0002-no-backend.md)), all data lives in the browser's
IndexedDB. IndexedDB is durable *most* of the time — but browsers (especially
iOS Safari) can evict it under storage pressure or after a period of PWA
inactivity. A single eviction would wipe months of weight logs, completions, and
reflections. For a tool meant to be trusted for five years, one silent data loss
is fatal: trust never comes back.

## Decision

**Backup and restore is a launch requirement, not a settings afterthought.** The
user's data is fully theirs and fully portable:

- **Export** the entire database to a single, versioned JSON file.
- **Import** that file, with strict validation (Zod) before anything is written.
- An **automatic safety backup** of current data is taken *before* any import
  overwrites it.
- A **forward-only migration runner** upgrades older backups to the current schema,
  so files survive across versions and devices.

The serialization, validation, and migration logic is pure and unit-tested,
independent of IndexedDB.

## Alternatives considered

- **Trust IndexedDB; add backup later.** Rejected: "later" means "after the first
  data loss," which is too late. Durability cannot be retrofitted into trust.
- **Auto-sync to a cloud as the backup.** Rejected — that is a backend
  ([0002](./0002-no-backend.md)) with all its costs, plus it makes the most private
  data leave the device.
- **Unversioned export.** Rejected: a backup you cannot safely restore years later
  (after the schema has changed) is not a backup. Versioning + migration is what
  makes the file durable across time.

## Why this decision won

"Your data is yours" is only true if you can *take it with you* and *get it back*.
Versioned export + validated import + pre-overwrite safety copy turns a fragile
local store into something genuinely sovereign and portable — copyable to any
device, restorable after any wipe, readable years from now. It is the concrete
mechanism behind the promise "if every server vanished, Atlas keeps working."

## Consequences

**Positive**
- A browser eviction is recoverable from a single file; data loss is survivable.
- Moving to a new phone/laptop is export → import, no accounts, no cloud.
- The pure, tested serialize/migrate layer makes the highest-stakes path trustworthy.

**Costs**
- Backup is a manual habit (export periodically) unless/until automated reminders
  are added in the Growth layer.
- Every schema change must ship a migration, forever.

**Risks & mitigations**
- *Risk:* the user never exports, then gets evicted. *Mitigation:* the pre-import
  safety copy and the in-app prominence of backup reduce this; an automatic
  periodic snapshot is a natural Growth-layer addition.
