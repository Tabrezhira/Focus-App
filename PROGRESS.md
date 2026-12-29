# Progress
Current: Batch 0, setup
Started: 2026-12-29 · Last update: 2026-12-29

- [x] Git, Expo app, folders (commit d8cb341)
- [x] Theme tokens from `ui-theme/` (commit d8cb341)
- [x] Vitest, TypeScript strict, ESLint, Prettier, Husky, Gitleaks (commit d8cb341)
- [x] Test version and daily version with separate app IDs (both build)
- [x] Kotlin lock module: small blocking test (10 Kotlin tests pass)
- [x] Test version installed on the owner's Galaxy A17, Android 17
- [x] Phone checks 1 to 5: cover, Close, Phone and Settings, end on time, app closed (all pass)
- [ ] Phone checks 6 to 10: screen off, restart, clock, battery saver, split screen   ← next: screen off, then restart. Battery saver and clock pass. Split screen done: needs a fix, see Known issues
- [x] Signing key in `../signing/`, daily version built and signed, no internet permission, not installed
- [x] Batch 1 change folder written: `docs/changes/batch-1-lock/`. Approved by the owner on 2026-12-29

Batch 1 code starts only after phone checks 6 to 10. The owner asked to be guided through them one at a time.

Notes: owner approved the plan and the tool installs on 2026-12-29. No emulator is needed, the phone is connected.
