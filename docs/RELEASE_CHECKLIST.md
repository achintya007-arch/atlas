# Release Checklist

The same gate before **every** production release of Atlas. Mark each item
**PASS / FAIL / N/A**, and only mark PASS if it was personally verified — never
assumed. A release ships only when there are no FAILs.

> This checklist reuses the verification process established in the v0.1 release
> audit. Keep it stable; add items only when a real gap is found.

## 1. Code health
- [ ] `npm run typecheck` — strict, no errors
- [ ] `npm test` — all tests pass
- [ ] `npm run build` — production build succeeds with no warnings
- [ ] No console errors, hydration warnings, or runtime warnings on load

## 2. PWA
- [ ] Manifest served and valid (name, `start_url`, `scope`, `display: standalone`)
- [ ] Icons 192 + 512 load; apple-touch-icon (180) present; maskable icon present
- [ ] `theme-color` + status-bar style set
- [ ] Service worker generated and served; precache populated
- [ ] Update behaviour works (new version activates on reopen)

## 3. Offline (test the production build)
- [ ] Startup with no network
- [ ] Completion works offline
- [ ] Daily Close works offline
- [ ] Reload / reopen preserves data
- [ ] Export produces a valid backup file
- [ ] Import restores it (with automatic pre-import safety copy)

## 4. Accessibility
- [ ] Touch targets ≥ 44px for actions
- [ ] Dialogs have role/aria-modal, Escape-to-close, focus management, labelled inputs
- [ ] Pinch-zoom not disabled
- [ ] Text contrast meets WCAG AA

## 5. Mobile audit (phone only)
- [ ] One-handed / thumb reach for primary actions
- [ ] Safe-area / notch handled (`viewport-fit=cover`)
- [ ] Keyboard does not obscure inputs
- [ ] Scrolling behaves

## 6. Repository & deployment
- [ ] Git clean; correct branch; intended commit is HEAD
- [ ] README, package.json, and scripts correct
- [ ] No required environment variables (or all documented and set)
- [ ] Deploys on Vercel from the GitHub repo with no special config

## 7. Post-deploy verification
- [ ] Production URL reachable over HTTPS
- [ ] Manifest, service worker, and icons served at the production URL
- [ ] App loads with no runtime errors
- [ ] Install to Home Screen → standalone launch (USER-VERIFY on device)
- [ ] Backup / export confirmed on the device

## 8. Records
- [ ] [CHANGELOG.md](./CHANGELOG.md) updated (what / why / friction)
- [ ] Any small choices logged in [DECISIONS.md](./DECISIONS.md)
- [ ] New accepted trade-offs in [KNOWN_LIMITATIONS.md](./KNOWN_LIMITATIONS.md)
