# Version 2: main rules

These are the rules that change how the app works. Each batch adds its own detailed rules, numbered from 96 on, before it is built.

## Start
- **1 minute to 12 hours.** The slider goes from 1 to 180 minutes. Custom goes up to 12:00. Changes rule 7.
- **Slide to start.** Letting go before the end starts nothing. A screen reader gets a normal button.

## Bags
- **3 bags, at most 6 apps each.** Changes rule 3. Your packed apps move to Bag 1.
- **The chosen bag is fixed when the lock starts.** Bags can't change during a lock. A routine uses the bag that is chosen when it starts.

## Lock
- **+15 min makes the lock longer, 4 times at most.** Example: ends 10:00, tap twice → ends 10:30. It is saved at once and survives a restart.
- **Slide to exit uses 1 parachute.** Time so far counts, no streak day. Changes rule 27.

## Parachutes, shields and streak
- **Every 7th day in a row gives 1 parachute and 1 shield,** at most 3 of each. Example: holding 3 on day 14 → still 3. Changes rule 25.
- **A finished lock of 5 minutes or more makes a streak day.** Changes "any length". Days earned before the update stay.
- **A missed day uses a shield,** the oldest missed day first. Example: streak 9, one shield, Tuesday missed → on Wednesday still 9. With none left it starts at 0.

## Pomodoro
- **Focus and break follow each other, and the last cycle has no break.** Example: 2 cycles of 25 and 5 from 09:00 → locked to 09:25, open to 09:30, locked to 09:55, done.
- **The phone is fully open in a break and locks by itself after it,** also with the app closed and after a restart.
- **Only focus time counts.** The example above counts 50 minutes. A parachute ends the whole Pomodoro.
- **One Pomodoro is one session.** No routine can start in its breaks. A routine that is due waits until the end.

## Stats
- **Day by hour, month by day, year by month.** A session over midnight is split over both days here. Example: 23:30 to 00:30 → 30 min on each day. The streak still counts it for the first day.
- **The totals of day, month and year always agree.**

## Dim screen and sounds
- **The dim screen shows only on the Lock page.** A tap leaves it. The clock moves a little every minute, to protect the screen.
- **Sounds play only during a lock and stop with it,** also when a call comes in.

## Everywhere
- **Everything works in dark and light, with 150% text, at 360 dp, and with a screen reader.**
- **Updating keeps all sessions, streak days, routines, parachutes and packed apps.**
- **Still no internet permission.**
