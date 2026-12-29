# Focus App: screen map

Status: Draft 3 · 2026-12-29 · personal use on one Android phone

Page order: allow access, focus dial, suitcase, lock screen, blocked app, session complete, settings, tower, routines, edit routine.

The start page `/` shows the Lock screen, a session's result, Allow access or the Focus dial, in that order.

Status at the end of each line is `planned`, `building` or `done`.

## Customer side

Android app for the owner, used without an account. The bottom bar has Focus, Tower and Routines. Settings opens from the top bar.

- Allow access (/, and /allow-access from Settings): shows a checklist of the permissions blocking needs, each with a tick when it is on · user can open the phone setting for each step · goes to Suitcase · Batch 1 · building
- Focus dial (/): shows the chosen minutes, unlock time, dial and packed apps · user can turn the dial, use the step buttons and start the lock · goes to Suitcase, Lock screen or Settings · Batch 1 · building
- Suitcase (/suitcase): shows the packed apps and a 0 to 4 counter · user can add or remove apps from a list of installed apps · goes to Focus dial · Batch 1 · building
- Lock screen (/): shows the countdown, unlock time and parachutes left · user can open a packed app or Phone, or hold 1.5 s to use a parachute · goes to Session complete · Batch 1 · building
- Blocked app (shown over the blocked app): shows that the app is blocked · user can close it · goes to Lock screen · Batch 1 · building
- Session complete (/): shows the time focused and how the session ended · user can finish, and from Batch 2 see the new floor · goes to Focus dial or Tower · Batch 1 · building
- Settings (/settings): shows parachutes left, next refill, permission status, theme, sound and app version · user can change theme and sound, and open Allow access · goes to Focus dial or Allow access · Batch 1 · building
- Tower (/tower): shows floors, streak, total hours, session count and a 7-day chart · user can scroll through the floors · goes to Focus dial · Batch 2 · planned
- Routines (/routines): shows each schedule with its days, times and switch · user can switch a routine on or off unless it is running · goes to Edit routine · Batch 3 · planned
- Edit routine (/routines/[id]): shows built-in templates, name, days, start and end time · user can create, change or delete a routine · goes to Routines · Batch 3 · planned

## Admin side

None. Removed by the owner on 2026-12-29.
