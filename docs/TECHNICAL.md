# Focus App: technical plan

Status: Draft 2 · 2026-12-29 · versions are in `STACK-NOTES.md`

## Stack

| Layer | Choice |
|---|---|
| App | Expo SDK 58 (React Native 0.88) + TypeScript 6.0 |
| Blocking | Our own Android module, written in Kotlin |
| Data | SQLite on the phone |
| Validation | Zod |
| Tests | Vitest for the rules, plus a checklist on the real phone |
| Builds | Built on this Mac, installed over USB. No Expo cloud service |
| Package manager | pnpm |

**Not used:** any server, website, hosting, Sentry, analytics, email or app store.

Android 10 or newer. Blocking needs custom native code, so the app can't run in the Expo Go app.

## Architecture

```
Phone
┌───────────────────────────────────────────┐
│ Screens (Expo)                            │
│   └ src/lib/api/                          │
│       ├ SQLite: sessions, streak, routines│
│       └ Lock module (Kotlin)              │
│           ├ keeps running during a lock   │
│           ├ checks which app is open      │
│           └ covers blocked apps           │
└───────────────────────────────────────────┘
```

- Screens never use SQLite or the lock module directly. Everything goes through `src/lib/api/`.
- The lock module ends the lock. It must work when the app's screens are closed.

## Two versions on the phone

| | Test version | Daily version |
|---|---|---|
| Name | Focus App Test | Focus App |
| Used for | Trying a batch before approval | Everyday use, after approval |
| Data | Separate | Separate, never touched by testing |
| Developer exit from a lock | Yes | No |

The two have different app IDs, so they can be installed side by side.

## How blocking works
1. Start saves the session and starts a service with a visible notification.
2. The service checks which app is open, through Android's Usage access.
3. If the app isn't allowed, our Blocked app page covers it.
4. When the timer ends, the service stops and the session is saved.

### Pomodoro
- The saved lock has the length of one focus part and one break. `partAt` works out the part from the time that has passed, so "now it's a break" is never saved and a restart can't leave it wrong. A normal lock has no lengths and is one long focus part.
- In a break nothing is covered. The service keeps reading which app is open, so it can cover it when the break ends.
- `PartAlarm` wakes the phone at each change and 1 minute before a break ends, so messages come with the screen off.
- Messages have a channel with sound and a silent one. The switch "Sound and vibration" chooses.
- One Pomodoro is one session. `planned_minutes` is its focus time, and Stats work out the focus parts from the start and the saved lengths.

Android's accessibility service is the backup method. It can react faster, but it can also read the screen, so it is only used if the first method fails the Batch 0 test, and only with the owner's OK.

### Permissions

| Permission | Why | Batch |
|---|---|---|
| Usage access | See which app is open | 1 |
| Display over other apps | Cover blocked apps | 1 |
| Notifications | Show that a lock is running | 1 |
| Unrestricted battery use | Stop the phone from ending the lock | 1 |
| Start after restart | Continue a lock | 1 |
| Alarms and reminders | Start routines on time, and messages about breaks | 3, 8 |

The app does not ask for internet access in the daily version.

## Data
Everything stays on the phone, in the app's private storage. Google's cloud backup is turned off for the app. Full detail is in `design/schema.sql`.

| Table | Purpose | Key fields |
|---|---|---|
| `settings` | One row of choices | theme, sound_enabled, last_dial_minutes, is_pomodoro, pomodoro_focus, pomodoro_break, pomodoro_cycles |
| `routines` | Automatic schedules | name, days, start_time, end_time, is_active |
| `focus_sessions` | Every lock that was started | source, status, planned_minutes, focused_seconds, local_date, focus_minutes, break_minutes, cycles |
| `tower_floors` | One row per day that counts for the streak. The old name is kept | floor_date, session_id |
| `parachute_events` | Parachutes given and used; the balance is the sum | change, reason, session_id, refill_month, earned_on |
| `shield_events` | Shields given and used; the balance is the sum | change, reason, earned_on, saved_day |

The lock module keeps the 3 bags and the chosen one. Table changes use numbered migrations that run when the app opens, and must never lose data.

## Main functions in `src/lib/api/`

| Function | What it does | Batch |
|---|---|---|
| `getPermissionStatus`, `openPermissionSettings` | Permission checklist | 1 |
| `listApps`, `getBags`, `saveBag`, `chooseBag` | 3 bags, at most 6 apps each | 1, 6 |
| `extendLock` | 15 more minutes, at most 4 times | 6 |
| `startSession`, `getActiveSession`, `finishSession` | The lock | 1 |
| `startPomodoro` | A lock with breaks | 8 |
| `useParachute`, `getParachuteBalance` | Early exit and refills | 1 |
| `getSettings`, `updateSettings` | Theme and sound | 1 |
| `getStats()`: `chart`, `streakPage`, `streak`, `result` | Stats, the Streak page, and the numbers on the Done page | 7 |
| `getRoutines()`: `list`, `save`, `remove`, `setActive`, `sendAll` | Schedules | 3 |

## Rules that must always hold
- Ending a session saves the session, its day, and any parachute or shield together, or not at all.
- Only one session can be active at a time.
- The home screen, Phone, emergency calls, the keyboard and phone Settings are never blocked.
- The lock uses the phone's internal timer, so changing the clock can't end it early.
- After a crash or restart, the app compares the saved session with the lock module and repairs any difference. The internal timer resets on restart, so the saved end time is used from then on.
- "Today" uses the phone's time zone at the start of the session. A session past midnight counts for the day it started.

## Testing
- Tests come first for every rule in a change folder.
- Vitest: timer, streak, shields, stats, parachute balance, routine times, overlaps, migrations.
- Real phone, every batch: allowed app, blocked app, parachute, app closed, phone restarted, permission removed, low battery mode, no internet, clock changed.

## Code standards
- Clear names, a short header on every source file, and doc comments on every exported function.
- Every table and field has a description.
- Prettier defaults.
- ESLint 9 with `typescript-eslint` recommended-type-checked and `eslint-config-expo`.
- Errors for `no-explicit-any`, `no-unused-vars`, `no-floating-promises` and `no-console` (warn and error allowed). `jsdoc/require-jsdoc` on exports.
- Before each commit: Prettier, ESLint and Gitleaks. All tests, types and the build must pass before a batch is offered for approval.
