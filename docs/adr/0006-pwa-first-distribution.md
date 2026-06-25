# ADR 0006: PWA-first distribution

- **Status:** Accepted · frozen 2026-06-25

## Context

Atlas must feel like a native application the user launches from their home
screen, and it must run on every device they own — Android phone, iPhone, Windows
laptop, and potentially macOS/Linux — without separate codebases or app-store
gatekeeping. The user is a solo developer/student who will not maintain native
apps for multiple platforms.

## Decision

Atlas is distributed as an **installable Progressive Web App**: a proper web app
manifest, a correctly configured service worker, full offline asset caching, real
PNG app icons (incl. maskable + apple-touch), `display: standalone`, a theme
colour, and safe-area handling. Installed, it launches from the home screen with
no browser chrome and behaves like a native app — on every platform that supports
Add to Home Screen / Install.

## Alternatives considered

- **Native apps (Swift / Kotlin) or React Native.** Rejected: multiple codebases or
  a heavy cross-platform toolchain, app-store review and accounts, and ongoing
  maintenance — enormous cost for a single-user tool, with no offsetting benefit.
- **A plain website (no install).** Rejected: it would not feel like an OS, would
  not get a home-screen presence, and would not reliably work offline.
- **Electron/Tauri desktop wrapper.** Rejected: solves desktop only, ignores mobile
  (the primary daily surface), and adds a build target.

## Why this decision won

A PWA is the only distribution that is simultaneously: one codebase, every
platform, no app store, installable, and offline-capable. It aligns perfectly with
"no backend" and "offline-first" — the same static build that runs in a tab
installs to the home screen and runs without a network. It gives the native *feel*
the product needs without any of the native *cost*.

## Consequences

**Positive**
- One build runs and installs everywhere; no stores, no review, no accounts.
- Home-screen, standalone, offline launch — the native feel, for free.

**Costs**
- iOS PWA support has rough edges (storage eviction, no rich install prompts);
  some "native" niceties (custom splash per device) require extra work.
- True offline/install behaviour only exists in the production build, so it must be
  verified there, not in dev.

**Risks & mitigations**
- *Risk:* iOS evicts the installed PWA's storage. *Mitigation:* data sovereignty
  ([0005](./0005-data-sovereignty.md)) makes that recoverable.
