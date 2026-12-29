# Lock and Settings: how it works now

From Batch 1, approved by the owner on 2026-12-29. **P** means the rule is also checked on the phone.
The numbers are kept from the change folder, because tests and commits refer to them.

## Allow access
1. **The dial opens only when all 4 permissions are on.** Example: Notifications is off → the app opens on Allow access, and Continue is switched off. P
2. **Each step opens the right phone setting and gets its tick on return.** P

## Suitcase
3. **At most 4 apps.** Example: 4 are packed, tap a fifth → "You have packed 4 apps. Remove one to add another."
4. **Phone, Clock, phone Settings and the home screen are not in the list,** because they are always open. P
5. **An uninstalled app leaves the Suitcase by itself.** Example: 3 packed, one uninstalled → 2/4.
6. **The Suitcase can't change during a lock.**

## Dial
7. **5 to 180 minutes, in steps of 5.** Example: at 175, tap +15 → 180.
8. **The last length is remembered.** Example: lock for 60 → next time the dial shows 60.
9. **The unlock time follows the dial.** Example: 18:01 with 45 min → "Unlocks at 18:46".
10. **An empty Suitcase is allowed.** Only the always-open apps work then.

## Lock
11. **Only one lock at a time.** Example: tap Start twice quickly → one session.
12. **Any app that isn't packed or always open is covered within about 1 second.** The Clock app is always open since Batch 3 (rule 79). P
13. **Split screen and pop-up windows are covered if either app is blocked.** P
14. **The lock continues after closing the app, a restart and with battery saver on.** P
15. **Time while the phone is switched off counts.** Example: 30 min lock, off for 10 min → 20 min or less left. P
16. **Changing the clock does not end the lock early.** P
17. **During a lock, Focus App always opens on the Lock screen.**
18. **There is no cancel button.** The test version has "End test lock", the daily version refuses it.

## Ending
19. **Timer ends → Completed.** All planned time counts, and today's floor is saved. A notification says the phone is open. P
20. **Parachute → ended early.** Time so far counts, no floor. Example: 45 min lock, parachute after 20 → "Ended early after 20 min".
21. **Usage access or Display over other apps off for 1 minute, or a force stop → Interrupted.** Time so far counts, no floor. Turned back on within the minute → the lock continues. Turning off Notifications or Unrestricted battery changes nothing, because blocking still works. P
22. **One floor a day.** Example: 3 finished sessions today → 1 floor.
23. **A session counts for the day it started.** Example: 23:30 to 00:30 → the first day.
24. **An ending is never lost or saved twice.** Example: the app is closed when the timer ends → it is saved once, at the next opening.

## Parachutes
25. **1 at the start, at most 1 held.**
26. **A refill comes on the 1st of the month if you hold 0.** Example: used 10 January → refill on 1 February. Holding 1 on 1 February and using it on 5 February → next refill 1 March.
27. **Letting go before 1.5 seconds uses nothing.**
28. **With 0 left, the button is switched off** and shows the next refill date.
29. **A parachute is used only if the lock really ends.**

## Settings
30. **Theme is Light, Dark or System,** and stays after closing the app.
31. **Sound off** stops both the dial clicks and the vibration.

## Data
32. **Updating the app keeps all data.** Table changes run in numbered steps, all or nothing.
33. **The daily version has no internet permission.**

## What can still get around the lock
- Turning off a permission, force stopping or uninstalling the app in phone Settings.
- Moving the phone's date to a new month to get a parachute early.
- The gaps listed under known issues in `docs/DEVELOPMENT.md`.
