# Progress
Current: Batch 5, new look and Start page · change docs/changes/batch-5-new-look/ (approved 2026-12-31)

- [x] 1. Length rules: limits, presets, texts (96 to 101)
- [x] 2. Migration step 3 and the 5-minute streak rule (105, 111)
- [x] 3. New colors, corners, square numbers and the contrast test (108, 109)
- [x] 4. Top bar and bottom bar (106, 107)
- [x] 5. Slide to start (102 to 104)
- [x] 6. Start page: cards, slider, arrows, custom length (97 to 101)
- [x] 7. New style on all other pages and over other apps (108, 110)
- [ ] 8. Silent phone checks: both themes, 150% text, screen reader names, update from 0.4.0 (P rules)
- [ ] 9. Separate review, fixes and docs
- [ ] 10. Install the test version, owner tries it and approves. Then version 0.5.0
Last update: 2026-12-31 · branch feat/v2-new-look, not pushed

- Batch 0 done, approved by the owner on 2026-12-29.
- Batch 1 done, approved by the owner on 2026-12-29. Change folder: docs/changes/archive/2026-12-29-batch-1-lock/
- Batch 2 done, approved by the owner on 2026-12-29, with rule 55 and the change to rule 48 from the review. Change folder: docs/changes/archive/2026-12-29-batch-2-tower/
- Batch 3 done, approved by the owner on 2026-12-29, with rule 83 from the review. Change folder: docs/changes/archive/2026-12-29-batch-3-routines/
- Batch 4 done, approved by the owner on 2026-12-30. Change folder: docs/changes/archive/2026-12-30-batch-4-floating-timer/

Notes:
- **The owner skipped the remaining sound checks, the overnight routine and the parachute in a routine.** docs/DEVELOPMENT.md lists what was not seen on a phone. Never run sound tests yourself.
- The test version on the phone is the approved one (code of c685a33, still labelled 0.3.0). Switched-off test alarms named FocusTest are still in its Clock app: delete only those. The 06:00 alarm is the owner's.
- After a restart the phone's USB answers only once the PIN is entered.
- The daily version 0.4.0 (commit 358538a, dist/focus-app.apk) is on the phone next to the test version, with its 4 permissions on, and published on GitHub. Never install 0.1.0: it has the double tap problem.
- android/ is the daily variant. Run `pnpm build` before installing a test version again.
- Use routines in only one of the two apps, or both lock the phone.
- main has Batches 0, 1 and 2 (pull request 1) and the new README (pull request 2). Batch 3 was merged with pull request 3. Batch 4 was merged with pull request 4. The owner's reference pictures are in ../UI-v2, outside this public repository: never commit them.
- Push and publish only when the owner asks.
