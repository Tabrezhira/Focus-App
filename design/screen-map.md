# Focus App: screen map

Status: version 0.5.0 · 2026-12-31 · personal use on one Android phone

Page order: allow access, start, suitcase, lock screen, blocked app, session complete, settings, tower, routines, edit routine.

The start page `/` shows the Lock screen, a session's result, Allow access or Start, in that order.

Status at the end of each line is `planned`, `building` or `done`.

## Customer side

Android app for the owner, used without an account. The bottom bar has Start, Bags, Routines and Stats. The top bar has the streak, the parachutes and Settings.

- Allow access (/, and /allow-access from Settings): shows a checklist of the permissions blocking needs, each with a tick when it is on · user can open the phone setting for each step · goes to Suitcase · Batch 1 · done
- Start (/): shows the chosen length and when the phone opens again · user can tap 15 min, 45 min, 3 hours or Custom, move the slider, use the arrows and slide to start · goes to Lock screen, Bags, Routines, Stats or Settings · Batch 5 · building
- Suitcase (/suitcase, the Bags tab): shows the packed apps and a 0 to 4 counter · user can add or remove apps from a list of installed apps · goes to Start · Batch 1 · done
- Lock screen (/): shows the countdown, unlock time and parachutes left · user can open a packed app or Phone, or hold 1.5 s to use a parachute · goes to Session complete · Batch 1 · done
- Blocked app (shown over the blocked app): shows that the app is blocked and the time left · user can close it · goes to Lock screen · Batch 1 · done
- Floating timer (shown over packed apps, the home screen and Clock): shows the time left · user can move it or tap it · goes to Lock screen · Batch 4 · done
- Session complete (/): shows the time focused and how the session ended · user can finish, and from Batch 2 see the new floor · goes to Start or Tower · Batch 1 · done
- Settings (/settings): shows parachutes left, next refill, permission status, theme, sound, floating timer and app version · user can change theme, sound and floating timer, and open Allow access · goes to Start or Allow access · Batch 1 · done
- Tower (/tower, the Stats tab): shows floors, streak, total hours, session count and a 7-day chart · user can scroll through the floors · goes to Start · Batch 2 · done
- Routines (/routines): shows each schedule with its days, times and switch · user can switch a routine on or off, never during a lock · goes to Edit routine · Batch 3 · done
- Edit routine (/routines/[id] and /routines/new): shows built-in templates, name, days, start and end time · user can create, change or delete a routine · goes to Routines · Batch 3 · done

## Admin side

None. Removed by the owner on 2026-12-29.
