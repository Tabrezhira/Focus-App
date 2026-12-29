# Batch 3: Routines

Status: Approved by the owner · 2026-12-29

## Why
Starting a lock by hand takes a decision every time. A routine takes that decision once: the phone locks by itself on the days and times you choose.

## What you will be able to do
- Open Routines from the bar at the bottom, next to Focus and Tower.
- Make a routine with a name, days, a start time and an end time, from blank or from a template.
- Switch a routine on or off, change it or delete it, when no lock is running.
- Let the phone lock and unlock by itself, also when Focus App is closed. The time and the floor count towards your Tower.

## Choices I made where the design was open
1. **The phone's Clock app is always open, in every lock.** Now it is covered. A ringing alarm can still be stopped, as the phone check showed, but alarms can't be seen or changed during a lock. Other alarm apps still need a place in the Suitcase.
2. **A notification comes 5 minutes before the start,** because a routine can begin while you are paying or using maps.
3. **A routine lasts 15 minutes to 12 hours.** The upper limit is new. It catches a wrong time, such as 09:00 to 08:00, which would lock the phone for 23 hours.
4. **A late start locks for the time that is left.** Example: the phone was off at 09:00 and on at 10:00 → locked until 11:00. With under 5 minutes left, it doesn't start.
5. **If a dial session is running at the start time, the routine starts right after it,** for the time that is left.
6. **A parachute opens the phone for the rest of that routine.** It doesn't lock again until its next day.
7. **A new or changed routine starts at its next start time,** never in the middle. Example: saved at 09:30 for 09:00 to 11:00 → it starts tomorrow.
8. **Two routines that are switched on can't overlap.** One that is switched off may.
9. **3 templates, from your mockup:** Study Sprint, Deep Work Morning and Digital Sunset. The wireframe had the first two.
10. **"Running until 11:00" on the Routines page is left out.** During a lock the app shows only the Lock screen, so nobody could see it. The Lock screen shows the routine's name instead.

## Not in this batch
Skipping one day, a Suitcase for each routine, holidays, calendar sync, more reminders, routines that repeat other than weekly.

## Good to know
- No new permission is needed. Android lets an app with Unrestricted battery, which you already turned on, start on time. **This is the biggest risk, so it is tried on your phone first.** If it isn't reliable, I stop and show you the options.
- The test and the daily version are separate apps. Switch a routine on in only one of them, or both will lock the phone.
- After a force stop in phone Settings, no routine starts until you open Focus App again.
