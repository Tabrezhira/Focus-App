# Progress
Batch 7 done, approved by the owner on 2026-12-31. Version 0.7.0 is the daily app on the phone. The newest download on GitHub is 0.8.0, a pre-release published on 2027-01-01 because the owner asked. It is the daily app since the same day.

Current: Batch 8, Pomodoro · change docs/changes/batch-8-pomodoro/, approved by the owner on 2026-12-31. Version 0.8.0.

- [x] Parts in Kotlin and the app, lock module, saving and Stats, Start page, Lock page (commit c688a16)
- [x] Separate review, 4 points fixed (commit fb2bb84), and silent phone checks. Results are in docs/DEVELOPMENT.md
- [x] Smooth motion, approved by the owner on 2026-12-31 · change docs/changes/smooth-motion/ (commits 84e4b46, 850ed1b), reviewed and checked without sound
- [x] Better tomato switch and text that never moves the page, asked for by the owner on 2027-01-01 (rules 209 and 210)
- [x] No text below the slide button, small arrows, large dial, 3 places for routines at the top, changes saved by themselves (rules 211 to 217, commit d4fd935). Checked on the phone
- [x] Routines like the owner's video: big times on top, folder tabs, tall switch, times that build up (rules 218 to 221). Checked on the phone
- [x] The same motion on Start, Bags, Routines and Stats (rules 222 to 224). The main pages are now tabs in `src/app/(tabs)`. Checked on the phone
- [x] Bags fits on the screen and no longer scrolls under a finger (rule 225). Checked on the phone
- [x] Separate review of everything since 850ed1b (rules 209 to 225): 5 findings, all fixed (rule 226).
- [x] Restart in a Pomodoro break with the owner, sound off: the break went on and the phone locked again after it
- [x] A break that ends while the screen is off, sound off: the phone locked by itself, the screen stayed off, YouTube was blocked after unlocking
- [ ] The owner tries Pomodoro and smooth motion in the test version and approves

Last update: 2027-01-01 · branch feat/v2-new-look, merged with pull request 5 on 2027-01-01

- Batch 0 done, approved by the owner on 2026-12-29.
- Batch 1 done, approved by the owner on 2026-12-29. Change folder: docs/changes/archive/2026-12-29-batch-1-lock/
- Batch 2 done, approved by the owner on 2026-12-29, with rule 55 and the change to rule 48 from the review. Change folder: docs/changes/archive/2026-12-29-batch-2-tower/
- Batch 3 done, approved by the owner on 2026-12-29, with rule 83 from the review. Change folder: docs/changes/archive/2026-12-29-batch-3-routines/
- Batch 4 done, approved by the owner on 2026-12-30. Change folder: docs/changes/archive/2026-12-30-batch-4-floating-timer/
- Batch 5 done, approved by the owner on 2026-12-31. Change folder: docs/changes/archive/2026-12-31-batch-5-new-look/
- Batch 6 done, approved by the owner on 2026-12-31. Change folder: docs/changes/archive/2026-12-31-batch-6-bags-lock/
- Batch 7 done, approved by the owner on 2026-12-31. Change folder: docs/changes/archive/2026-12-31-batch-7-stats-streak-routines/

Notes:
- **The owner skipped the remaining sound checks, the overnight routine and the parachute in a routine.** docs/DEVELOPMENT.md lists what was not seen on a phone. Never run sound tests yourself.
- The test version on the phone is Batch 8, labelled 0.8.0. Switched-off test alarms named FocusTest are still in its Clock app: delete only those. The 06:00 alarm is the owner's.
- After a restart the phone's USB answers only once the PIN is entered.
- The daily version 0.6.0 (dist/focus-app.apk, SHA-256 dcbb6e68…) was installed over 0.5.0 on 2026-12-31. It opens with its data. GitHub still has 0.4.0. Never install 0.1.0: it has the double tap problem.
- android/ is the daily variant. Run `pnpm build` before installing a test version again.
- Use routines in only one of the two apps, or both lock the phone.
- main has Batches 0, 1 and 2 (pull request 1) and the new README (pull request 2). Batch 3 was merged with pull request 3. Batch 4 was merged with pull request 4. The owner's reference pictures are in ../UI-v2, outside this public repository: never commit them.
- Push and publish only when the owner asks.
