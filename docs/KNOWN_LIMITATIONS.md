# Known Limitations

Things we know are imperfect and **consciously accept**. Writing them down once
stops us from rediscovering the same trade-off every few months and re-debating it.
Most of these are direct, intended consequences of frozen decisions — each links to
the ADR that explains *why* the trade-off is worth it.

---

- **No cloud sync.** Atlas has no backend by design. Accepted cost: no automatic
  sync. → [ADR 0002](./adr/0002-no-backend.md)
- **Phone and desktop databases are separate.** Data lives in each device's
  IndexedDB; there is no shared store. Moving between devices is a manual
  export/import. → [ADR 0002](./adr/0002-no-backend.md), [ADR 0005](./adr/0005-data-sovereignty.md)
- **Backup is manual.** You must export periodically; nothing backs up for you yet.
  This is the main durability responsibility on the user. → [ADR 0005](./adr/0005-data-sovereignty.md)
- **IndexedDB can be evicted.** Browsers (especially iOS) may clear local storage
  under pressure or long inactivity. Mitigated only by manual backup. →
  [ADR 0005](./adr/0005-data-sovereignty.md)
- **No authentication.** Access control is the device lock screen, nothing more. On
  an unlocked, handed-over device, Atlas is open. → [ADR 0003](./adr/0003-no-authentication.md)
- **Single user, forever.** No accounts, sharing, or multi-user anything. Atlas is
  built for exactly one person. → [ADR 0002](./adr/0002-no-backend.md)
- **iOS PWA rough edges.** Install is Safari-only; there is no custom per-device
  splash image (iOS shows the background colour); storage eviction is more
  aggressive than on Android. → [ADR 0006](./adr/0006-pwa-first-distribution.md)
- **Seasons are manual.** You set and unset the season yourself; Atlas does not
  detect life phases automatically. → [ADR 0011](./adr/0011-seasons.md)
- **Completion has no acknowledgement yet.** Marking a block done is silent. This is
  a deliberate deferral, not an oversight — see [IDEAS.md](./IDEAS.md).

> If a limitation here ever stops being acceptable, that change must be driven by a
> [FRICTION.md](./FRICTION.md) entry — not by speculation. Re-opening a trade-off
> requires real evidence that the world changed.
