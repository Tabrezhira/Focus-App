# Progress
Current: Batch 6, bags, Lock page and Done page · change docs/changes/batch-6-bags-lock/, approved by the owner on 2026-12-31

- [x] 1 to 6. Data, lock module and pages, with tests (adc881c, 442025c)
- [ ] 7. Silent phone checks   ← next: only the restart is left, after +15. The owner enters the PIN. Results are in docs/DEVELOPMENT.md
- [x] 8. Separate review and fixes (ac7ac84), docs
- [ ] 9. The owner tries it and approves

Last update: 2026-12-31 · branch feat/v2-new-look, not pushed

- Batch 0 done, approved by the owner on 2026-12-29.
- Batch 1 done, approved by the owner on 2026-12-29. Change folder: docs/changes/archive/2026-12-29-batch-1-lock/
- Batch 2 done, approved by the owner on 2026-12-29, with rule 55 and the change to rule 48 from the review. Change folder: docs/changes/archive/2026-12-29-batch-2-tower/
- Batch 3 done, approved by the owner on 2026-12-29, with rule 83 from the review. Change folder: docs/changes/archive/2026-12-29-batch-3-routines/
- Batch 4 done, approved by the owner on 2026-12-30. Change folder: docs/changes/archive/2026-12-30-batch-4-floating-timer/
- Batch 5 done, approved by the owner on 2026-12-31. Change folder: docs/changes/archive/2026-12-31-batch-5-new-look/

Notes:
- **The owner skipped the remaining sound checks, the overnight routine and the parachute in a routine.** docs/DEVELOPMENT.md lists what was not seen on a phone. Never run sound tests yourself.
- The test version on the phone is Batch 6, labelled 0.6.0. Switched-off test alarms named FocusTest are still in its Clock app: delete only those. The 06:00 alarm is the owner's.
- After a restart the phone's USB answers only once the PIN is entered.
- The daily version 0.5.0 (dist/focus-app.apk, SHA-256 55777018…) was installed over 0.4.0 on 2026-12-31. It opens with its data. GitHub still has 0.4.0. Never install 0.1.0: it has the double tap problem.
- android/ is the test variant. `pnpm build:daily` makes the daily one.
- Use routines in only one of the two apps, or both lock the phone.
- main has Batches 0, 1 and 2 (pull request 1) and the new README (pull request 2). Batch 3 was merged with pull request 3. Batch 4 was merged with pull request 4. The owner's reference pictures are in ../UI-v2, outside this public repository: never commit them.
- Push and publish only when the owner asks.
