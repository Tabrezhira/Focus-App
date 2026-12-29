# Progress
Current: Batch 3, Routines · branch feat/batch-3-routines · change docs/changes/batch-3-routines/
Last update: 2026-12-29

- Batch 0 done, approved by the owner on 2026-12-29.
- Batch 1 done, approved by the owner on 2026-12-29. Change folder: docs/changes/archive/2026-12-29-batch-1-lock/
- Batch 2 done, approved by the owner on 2026-12-29, with rule 55 and the change to rule 48 from the review. Change folder: docs/changes/archive/2026-12-29-batch-2-tower/

- [ ] 1. Start on time, tried on the phone first: alarm, deep sleep, screen off, app closed. Stop and show the owner the options if it isn't reliable (65)   ← next
- [ ] 2. Clock app always open, with a real ringing alarm during a lock (79)
- [x] 3. Routine rules in Kotlin: next start, late start, once a day, clock and time zone (58, 68, 70, 71, 73)
- [x] 4. Starting, notice, waiting for a dial session, missing permission, restart (65 to 70, 72 to 74)
- [x] 5. Saving locks that started by themselves, with a real test database (75, 77, 78)
- [x] 6. Routine rules and saving in the app: length, overlaps, templates, texts (56 to 63, 74)
- [x] 7. Routines page, third tab and switch (59, 64, 74, 80)
- [x] 8. Edit routine page with templates, days, times and delete (56 to 63)
- [x] 9. Lock screen with the routine's name, and a lock that starts while the app is open (75, 76)
- [x] 10. Large text, 360 dp width, dark theme and screen reader check (82)
- [x] 11. Phone checklist in a release build: all P rules, one overnight routine, an update over Batch 2 during a lock (81). The owner enters the PIN after a restart (silent checks passed, the rest skipped by the owner)
- [x] 12. Separate review, fixes and docs
- [ ] 13. Install the test version, owner tries it and approves   ← next

Notes:
- **The owner skipped the remaining sound checks** on 2026-12-29 (66, 69, 72, 77, 79, 83). They are listed as not seen on a phone in docs/DEVELOPMENT.md. Never run sound tests yourself.
- The owner also skipped the overnight routine. Next: the owner tries Routines and approves, including rule 83 (task 13).
- Task 12: 8 findings, all fixed (docs/DEVELOPMENT.md, Batch 3 review). The fixed version is on the phone since 2026-12-29 and passed the silent checks. Of the fixes, the messages (66, 72, 83) are not tried yet: they make a sound. Rule 83 is new and needs the owner's approval.
- Task 11: the silent checks passed (docs/DEVELOPMENT.md, Phone checklist). **Still open there:** everything with sound, the parachute, and the overnight routine. Ask the owner first. No test lock or routine is left on the phone. After a restart its USB answers only once the PIN is entered.
- Task 10 is done, results in docs/DEVELOPMENT.md. TalkBack itself was not turned on, because it speaks. Do that in task 11 if the owner allows sound.
- A routine that already ran today and is then changed to a later time today starts again today (rule 71). Without a change it starts once a day (rule 70).
- Task 1, measured so far: exact alarms need no new permission, and in deep sleep a lock started 0.06 s late (docs/DEVELOPMENT.md). With the app closed it started on time (task 11). It also did with battery saver on and the screen off, so task 1 only misses a night of real sleep.
- Task 2: the code is written. Clock opened during a lock on the phone. Still to do: stop a ringing alarm on this version. **No alarm, sound or vibration tests on the phone until the owner says so** (owner, 2026-12-29). A lock that finishes by itself also sends a notification that can sound, so end test locks by hand.
- The phone has the test version of task 12, without routines. Switched-off test alarms named FocusTest are still in its Clock app: delete only those. The 06:00 alarm is the owner's.
- The daily version 0.2.0 is built (dist/focus-app.apk) and published on GitHub, but not installed. Ask the owner first. Never install 0.1.0: it has the double tap problem.
- A restart during a lock with a blocked app open passed on the final version, 2026-12-29.
- main has Batches 0, 1 and 2, merged on 2026-12-29 (pull request 1). Batch 3 goes on the branch feat/batch-3-routines. Push and publish only when the owner asks.
