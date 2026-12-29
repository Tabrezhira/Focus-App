# Progress
Current: Batch 3, Routines · branch feat/batch-3-routines · change docs/changes/batch-3-routines/
Last update: 2026-12-29

- Batch 0 done, approved by the owner on 2026-12-29.
- Batch 1 done, approved by the owner on 2026-12-29. Change folder: docs/changes/archive/2026-12-29-batch-1-lock/
- Batch 2 done, approved by the owner on 2026-12-29, with rule 55 and the change to rule 48 from the review. Change folder: docs/changes/archive/2026-12-29-batch-2-tower/

- [ ] 1. Start on time, tried on the phone first: alarm, deep sleep, screen off, app closed. Stop and show the owner the options if it isn't reliable (65)   ← next
- [ ] 2. Clock app always open, with a real ringing alarm during a lock (79)
- [ ] 3. Routine rules in Kotlin: next start, late start, once a day, clock and time zone (58, 68, 70, 71, 73)
- [ ] 4. Starting, notice, waiting for a dial session, missing permission, restart (65 to 70, 72 to 74)
- [ ] 5. Saving locks that started by themselves, with a real test database (75, 77, 78)
- [ ] 6. Routine rules and saving in the app: length, overlaps, templates, texts (56 to 63, 74)
- [ ] 7. Routines page, third tab and switch (59, 64, 74, 80)
- [ ] 8. Edit routine page with templates, days, times and delete (56 to 63)
- [ ] 9. Lock screen with the routine's name, and a lock that starts while the app is open (75, 76)
- [ ] 10. Large text, 360 dp width, dark theme and screen reader check (82)
- [ ] 11. Phone checklist in a release build: all P rules, one overnight routine, an update over Batch 2 during a lock (81). The owner enters the PIN after a restart
- [ ] 12. Separate review, fixes and docs
- [ ] 13. Install the test version, owner tries it and approves

Notes:
- Task 1, measured so far: an exact alarm is allowed without a new permission, and one with the screen on came 12 ms late. **Still to do:** the screen off in deep sleep, two alarms 5 minutes apart, battery saver, and starting the lock from the alarm.
- Task 2: the code is written. Clock opened during a lock on the phone. Still to do: stop a ringing alarm on this version. **No alarm, sound or vibration tests on the phone until the owner says so** (owner, 2026-12-29). A lock that finishes by itself also sends a notification that can sound, so end test locks by hand.
- The owner's phone has a temporary measuring version (version code 2) with test alarms named FocusTest in the Clock app. Replace the version and delete only those alarms. The 06:00 alarm is the owner's.
- The daily version 0.2.0 is built (dist/focus-app.apk) and published on GitHub, but not installed. Ask the owner first. Never install 0.1.0: it has the double tap problem.
- A restart during a lock with a blocked app open passed on the final version, 2026-12-29.
- main has Batches 0, 1 and 2, merged on 2026-12-29 (pull request 1). Batch 3 goes on the branch feat/batch-3-routines. Push and publish only when the owner asks.
