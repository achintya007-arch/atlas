# ADR 0003: No authentication

- **Status:** Accepted · frozen 2026-06-25

## Context

Apps gate themselves behind login. But authentication exists to answer "who are
you?" — a question Atlas never needs to ask, because there is exactly one user and
the app already lives on that user's personal device, behind the device's own lock
screen.

## Decision

Atlas has **no authentication, no accounts, no login**. Opening the app *is* the
authentication. Device-level security (the phone/laptop lock) is the only access
control, and it is sufficient.

## Alternatives considered

- **A passcode/PIN inside Atlas.** Rejected: it adds friction to an app meant to be
  opened ~20 times a day and reduce cognitive load, while duplicating the
  protection the device already provides. A daily-use OS that nags for a PIN gets
  abandoned.
- **Optional biometric lock.** Reasonable for sensitive sections, but premature:
  there is no shared device scenario today, and it would be the first of many
  "configuration" toggles we explicitly avoid.
- **Account login (for future sync).** Rejected together with the backend
  ([0002](./0002-no-backend.md)) — no server, no accounts.

## Why this decision won

Authentication only earns its cost when it protects against a real threat. The
real threat model for a single-user personal OS is "someone picks up my unlocked
phone" — and that is the device's job, not Atlas's. Adding auth would create
friction and a maintenance burden to defend against a threat the platform already
handles. Every interaction must justify itself; a login screen cannot.

## Consequences

**Positive**
- Zero friction on open — the app is *there*, instantly, every time.
- Nothing to build, store, reset, or get wrong (no password handling, no token
  expiry, no account recovery).

**Costs**
- No in-app protection if the device itself is unlocked and handed to someone.

**Risks & mitigations**
- *Risk:* genuinely sensitive content (reflections) on a shared/unlocked device.
  *Mitigation:* if this ever becomes real, add an *optional* biometric lock as a
  deliberate, scoped feature — never a mandatory login. Until the threat is real,
  building for it violates restraint.
