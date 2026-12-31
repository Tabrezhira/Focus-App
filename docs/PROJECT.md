# Focus App: project

Status: Draft 2 · 2026-12-29 · personal use only

## What we are building
An Android app, for the owner's own phone, that locks distracting apps for a set time. It allows up to 4 essential apps and has no cancel button, only a limited emergency exit called a parachute.

It is installed straight onto the phone. It has no account, website, server or app store listing, and it never uses the internet.

## Problems it solves
- Built-in blockers are easy to dismiss.
- Social media, video and games interrupt work and study.
- Blocking everything is impractical, because a few essentials are still needed.
- Focus habits don't last without visible progress or a routine.

## Role

| Role | Who | Login |
|---|---|---|
| Owner | The one person using the app | None |

## Exceptions to the USDS standard
Approved by the owner on 2026-12-29: no login, no admin, no server backend, no admin MCP server, no website or PWA, no `/dev` page, no hosting or staging site, no Sentry, no store release, no iPhone version.

## Batches

### Batch 1: Lock
- **User does:** allows access, packs the Suitcase, sets the dial, starts the lock, can use a parachute, and changes Settings.
- **Flow:** open app → allow access → pack up to 4 apps → set 5 to 180 minutes → Start → other apps are blocked → timer ends → unlock. Early exit: hold 1.5 s to use a parachute.

### Batch 2: Tower
- **User does:** sees floors, streak, total hours, sessions and a 7-day chart.
- **Flow:** finish a session → today's floor is added → open Tower. A missed day resets the streak, but the floors stay.

### Batch 3: Routines
- **User does:** creates schedules that lock the phone automatically, from blank or from a built-in template.
- **Flow:** New → name, days, start and end time → Save → the lock starts and ends on schedule → counts towards the Tower. It can be switched off, but not while running.

### Batch 4: Floating timer
- **User does:** sees the time left on top of packed apps during a lock, moves it, taps it to open the Lock screen, or switches it off in Settings.
- **Flow:** start a lock → open a packed app → the countdown floats on top → the lock ends and it goes away.

## Rules
- **Parachutes:** 1 to start, 1 refill per month, at most 1 held.
- **Floors:** one finished session of any length earns the day's floor.
- **Using a parachute:** the time counts towards totals, but earns no floor or streak day.
- **Always open:** the home screen, Phone, Clock, emergency calls, the keyboard and phone Settings. Phone uses no Suitcase space.
- **No other way out:** without a parachute, the lock ends when the timer does.

## Not in this version
Payments, friends and leaderboards, AI coach, computer blocking, accounts, sync, iPhone, other people using the app.

## Success
1. Blocked apps stay blocked until the timer ends, including after closing the app or restarting the phone.
2. At least 80% of sessions finish without a parachute.
3. The app is still in use in its second week.

All three can be seen in the app or by using it.

## Known limits
- Removing the app's permission in phone Settings, or uninstalling it, ends the lock. If the app still runs, it marks the session Interrupted.
- A blocked app may show for about a second before it is covered.
- Uninstalling the app, or changing phones, loses the Tower, routines and history.

## Target date
31 March 2027 at the latest. There is no store review to wait for.

## Version history

| Version | Date | What |
|---|---|---|
| v1 | 2026-12-29 | This version: Lock, Tower, Routines, for one Android phone |
| v1.1 | 2026-12-30 | Adds the floating timer, app version 0.4.0 |
| v2, part 1 | 2026-12-31 | New look and Start page, locks from 1 minute to 12 hours, app version 0.5.0 |
| v2, part 2 | 2026-12-31 | 3 bags, new Lock page with 15 more minutes, earned parachutes, Done page, app version 0.6.0 |
