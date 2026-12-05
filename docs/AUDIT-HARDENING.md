# Audit hardening and release gate

Base: `9b78693` (v0.2.0). This branch bundles correctness, ledger reliability and PWA hardening for review. It does not declare a stable release.

## Implemented
- Strict rupiah parser, combined Rp/suffix parsing, ambiguity warning, own-property alias lookup.
- ISO dates, explicit total debit precedence, conservative bank detection and adverse status warnings.
- Database v3 UUID migration, runtime write validation, possible-duplicate warnings, JSON backup, atomic restore snapshot and undo.
- CSV malformed quote rejection and source length limits.
- Build-generated precache of JS/CSS chunks, version-consistent shell, same-origin cache isolation, share IDs and expiry.
- OCR single-job cancellation, timeout, image byte/pixel limits; draft retention across views and update guard.
- Basic security headers, error boundary, new regression and browser tests.

## Remaining / verification gates
- Run npm ci, npm audit, typecheck, Vitest, production build, Playwright; verify actual Cloudflare response headers and OCR under CSP.
- Test existing v2 databases and rollback with realistic backups, multiple tabs and large data. Do not deploy before validation.
- Cross-browser/real-device OCR and Android share intent; verify service-worker upgrades and first-visit offline behavior.
- OCR confidence calibration, per-bank module refactor and representative anonymized fixtures; adverse status warnings remain advisory.
- CSV formula prefix round-trip ambiguity remains for historical CSVs; use JSON for lossless backups. No claim of encrypted backup.
- Optional backup reminders; app lock, performance/axe testing and formal license decision remain pending.
- Branch protection and required CI checks need repository administration; no settings changed.
- No production release, dependency upgrades, or automatic merge in this PR.

## Rollback notes
Database v3 is an upgrade from v2. Do not deploy an older build expecting database v2 after migration; test forward-fix/compatible rollback. Export JSON before release. Keep the application origin stable; clearing browser data also clears the rollback snapshot.
