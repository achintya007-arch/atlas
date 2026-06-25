# Ideas

Interesting ideas that surfaced during design or use, **deliberately not
implemented**. An idea only graduates out of this file when real usage — a
[FRICTION.md](./FRICTION.md) entry — proves it is needed. Most ideas should stay
here forever; that is success, not neglect.

> Holding an idea here is a feature, not a backlog debt. The goal is the best life,
> not the most features.

---

## Deferred to the Growth layer (gated on real data)

These were intentionally postponed at v0.1 because they require months of Daily
Close data to be honest rather than fabricated. See [ROADMAP.md](./ROADMAP.md).

- **Acknowledgement on completion** — a quiet "you moved toward <identity>" when a
  block is done. Deferred because identity-on-completion is a Growth concern; a
  premature version risks confetti. *(Noted as real in the habit audit.)*
- **Pattern memory** — "you skip Monday gym", "you work best after football".
  Needs evidence before Atlas may claim it.
- **Narrative** — "a year ago you weighed…". Needs history to exist first.
- **Advisor mode** — Atlas gently pushing against your own patterns, only once it
  has earned the right (mirror → observer → advisor).

## Considered and parked

- **Automatic season detection** — infer Exams from a calendar, illness from
  behaviour. Parked: a confidently-wrong auto-mode is worse than a one-tap manual
  switch.
- **Automatic backup snapshots / reminders** — reduce reliance on remembering to
  export. Plausible, but parked until manual backup is shown to fail in practice.
- **Command palette / keyboard shortcuts** — power-user navigation. Parked:
  phone-first; revisit only if desktop use becomes real.
- **Optional biometric lock** — for sensitive reflections on a shared/unlocked
  device. Parked until that threat is real (see [ADR 0003](./adr/0003-no-authentication.md)).
- **Energy inference** — derive energy instead of asking. Parked: offline, there is
  little to infer from; the 3-tap Close is the honest sensor for now.
- **Richer catch-up** — handling a heavily-missed day with more than one item.
  Parked: watch whether the single-item catch-up is genuinely insufficient in use.

<!--
Template:

### <idea>
<what it is, in a sentence or two>. **Why not now:** <reason / what evidence would
graduate it>.
-->
