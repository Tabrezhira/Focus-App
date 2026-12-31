# Focus App: screen map

Status: version 0.8.0 · 2026-12-31 · personal use on one Android phone

Page order: allow access, start, bags, lock screen, blocked app, done, settings, stats, streak, routines.

The start page `/` shows the Lock screen, a session's result, Allow access or Start, in that order.

Status at the end of each line is `planned`, `building` or `done`.

## Customer side

Android app for the owner, used without an account. The bottom bar has Start, Bags, Routines and Stats. The top bar has the streak, the parachutes and Settings.

- Allow access (/, and /allow-access from Settings): shows a checklist of the permissions blocking needs, each with a tick when it is on · user can open the phone setting for each step · goes to Bags · Batch 1 · done
- Start (/): shows the chosen length and when the phone opens again · user can tap 15 min, 45 min, 3 hours or Custom, move the slider, use the arrows and slide to start · goes to Lock screen, Bags, Routines, Stats or Settings · Batch 5 · done
- Start, Pomodoro (/): shows focus, break and cycles, when the phone opens and when all is over · user can open and close it with the tomato button, choose focus or break and change it with the slider, choose 2, 4, 6 or 8 cycles, and slide to start · goes to Lock screen, Bags, Routines, Stats or Settings · Batch 8 · building
- Bags (/bags): shows the 3 bags, the apps in the open one, parachutes and the days until the next one · user can choose the bag for the next lock, and add or remove up to 6 apps · goes to Start · Batch 6 · done
- Lock screen (/): shows hours, minutes, seconds, the end time, parachutes, packed apps and Phone · user can open an app or Phone, add 15 minutes up to 4 times, or slide to exit with a parachute · goes to Done · Batch 6 · done
- Lock screen in a Pomodoro (/): in focus the time left in this part, which part it is, when the break starts and when all is over, and in a break when the phone locks again · user can open packed apps, or slide to exit with a parachute · goes to Done · Batch 8 · building
- Blocked app (shown over the blocked app): shows that the app is blocked and the time left · user can close it · goes to Lock screen · Batch 1 · done
- Floating timer (shown over packed apps, the home screen and Clock): shows the time left · user can move it or tap it · goes to Lock screen · Batch 4 · done
- Done (/): shows minutes of this session and today, the streak and this week · user can share, finish or open the streak · goes to Start or Streak · Batch 6 · done
- Settings (/settings): shows parachutes left, next refill, permission status, theme, sound, floating timer and app version · user can change theme, sound and floating timer, and open Allow access · goes to Start or Allow access · Batch 1 · done
- Stats (/stats): shows focus time as bars for a day, month or year, with the total · user can turn the dial, use the arrows and switch between Day, Month and Year · goes to Start, Bags, Routines, Streak or Settings · Batch 7 · done
- Streak (/streak): shows days in a row, saved days, shields, best day, total time, average a day and the longest streak · opened with the streak at the top of a page · goes back · Batch 7 · done
- Routines (/routines): shows one routine at a time with its times, days and switch, and tabs for the others · user can add, change, rename, switch or delete a routine, never during a lock · goes to Start, Bags, Stats, Streak or Settings · Batch 7 · done

## Admin side

None. Removed by the owner on 2026-12-29.
