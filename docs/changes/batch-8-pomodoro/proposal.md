# Batch 8: Pomodoro

Status: Approved by the owner on 2026-12-31 · building · part of `docs/changes/v2-new-look/`

## Why
The fourth step to version 2. Long work is easier with short breaks, and the phone should lock again after each one without you doing anything.

## What you will be able to do
- **Set it on the Start page.** Tap the tomato button. Choose the focus time, the break and 2, 4, 6 or 8 cycles, then slide to start.
- **Have real breaks.** The phone is fully open in a break and locks again by itself, also with the app closed.
- **See where you are.** During focus the Lock page shows "Focus 1 of 2" and when the break comes. In a break it shows when the phone locks again.

Example: 2 cycles of 25 and 5 minutes, started at 10:00. Locked until 10:25, open until 10:30, locked until 10:55, then done. It counts as 50 minutes.

## Choices I made
1. **Focus is 5 to 60 minutes, a break is 1 to 30.** It starts with 25 and 5, 2 times. Your last choice is remembered.
2. **The last cycle has no break after it.** The phone just opens.
3. **Ending it in a break also costs a parachute.** Otherwise a break would be a free way out.
4. **Bags, routines and Settings in Focus App stay closed in a break.** They could weaken the next focus time.
5. **You get a message when a break starts, and one 1 minute before it ends.** They make your phone's normal message sound, and are silent if "Sound and vibration" is off in Focus App.
6. **No +15 min in a Pomodoro,** as agreed for version 2.
7. **A whole Pomodoro is one session.** It counts for the streak when it is finished.

## Not in this batch
Dim screen and sounds (Batch 9). Skipping a break or making it longer.

## Risks
- This changes the lock itself. If something is wrong, the phone could stay open after a break or stay locked in one. That part gets the most tests, and a restart in a break is checked on the phone.
- It becomes version 0.8.0. Going back to 0.7.0 afterwards is not possible without losing data.
