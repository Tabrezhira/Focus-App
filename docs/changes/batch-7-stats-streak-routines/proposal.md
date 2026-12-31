# Batch 7: Stats, Streak page with shields, and Routines

Status: Approved by the owner on 2026-12-31 · building · part of `docs/changes/v2-new-look/`

## Why
The third step to version 2. You see when you really focus, one missed day no longer ends your streak, and a routine is changed on one page.

## What you will be able to do
- **Stats:** see your focus time for a day, a month or a year. Turn the dial to choose an hour, a day or a month, and use the arrows to go back in time.
- **Streak page:** days in a row, your shields, best day, total time, average a day and longest streak. Tap the streak at the top of any page to open it.
- **Shields:** every 7 days in a row give 1, at most 3. A missed day uses one by itself, and your streak goes on.
- **Routines:** see a routine, change its days with a tap and its times with two rulers, all on one page.

## What goes away
- **The Tower with its floors.** Its place is taken by the Streak page and Stats. All your days stay saved.
- The number of finished sessions ("19 of 21"). It is not in the drawings you approved.
- The separate page for editing a routine.

## Choices I made
1. **You start with 0 shields.** Days missed before you earn one are not repaired.
2. **A saved day keeps the streak, but doesn't add to it.** Example: 9 days, Tuesday saved by a shield, a lock on Wednesday → 10.
3. **Two missed days need two shields.** With only one, it is used for the first day and the streak still ends on the second.
4. **A lock over midnight is split in Stats,** and in "today" on the Done page. For the streak it still counts for the day it started.
5. **Changes to a routine need a tap on Save.** The On switch works at once. If you leave with changes, the app asks first.
6. **The rulers move in steps of 5 minutes.** Tap the time below a ruler for an exact minute.
7. **"Average a day" counts every day since your first lock,** also days without one.

## Not in this batch
Pomodoro (Batch 8), dim screen and sounds (Batch 9).

## Risks
- Shields change how the streak is counted, and parachutes depend on the streak. This part gets the most tests.
- How apps are blocked and how routines start doesn't change.
- It becomes version 0.7.0. Going back to 0.6.0 afterwards is not possible without losing data.
