# ADR 0004: Offline-first architecture

- **Status:** Accepted · frozen 2026-06-25

## Context

Atlas is the place the user starts and ends every day. It must be available in a
hostel with bad Wi-Fi, on a phone in airplane mode, on a train, at 2am with no
signal. "Works when online, degrades when offline" is the normal posture for web
apps — and it is the wrong one for an operating system you depend on.

## Decision

Atlas is **offline-first, not offline-capable**. Every screen, every interaction,
every asset, and every feature must function with no network, after a single
install. There is never a spinner waiting on a server, and no normal operation
depends on an external request. If the internet vanished forever, Atlas would keep
working exactly as before.

## Alternatives considered

- **Offline-capable (online-first with a cache fallback).** The common PWA posture.
  Rejected: it treats offline as a degraded mode, which means edge cases where the
  app waits, fails, or shows stale spinners — unacceptable for a daily-depended-on
  tool.
- **Online-only.** Rejected immediately; incompatible with the entire premise.
- **Hybrid: local data but networked assets/fonts.** Rejected as a trap — a single
  runtime dependency on a CDN (e.g. Google Fonts) silently breaks offline. Fonts
  are self-hosted at build time precisely to avoid this.

## Why this decision won

Offline-first is downstream of "no backend" ([0002](./0002-no-backend.md)) and
upstream of "calm." Calm comes partly from *certainty* — the app is always there,
always instant, never asking you to wait on a network you may not have. Making
offline the default (and online irrelevant) is the only posture that delivers that
certainty without exception.

## Consequences

**Positive**
- Instant, certain availability everywhere. No latency, no outages, no spinners.
- Forces discipline: self-hosted fonts, local data, no runtime API calls.

**Costs**
- The service worker must precache the app shell; build output must be cache-safe.
- Verifying offline behaviour requires testing the *production* build (the SW is
  disabled in dev), which is slightly more work than a dev-only check.

**Risks & mitigations**
- *Risk:* a dependency sneaks in a runtime network call. *Mitigation:* the offline
  audit — every route, interaction, icon, asset, font, and export/import verified
  with no network — is part of the definition of done, not a nice-to-have.
