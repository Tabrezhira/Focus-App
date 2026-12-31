# Batch 8: design

Pages: "Pomodoro", "Pomodoro, focus" and "Pomodoro, break" in `design/v2-pages.html`. The last two are new.

## Data, migration step 6
Only new columns, nothing existing is changed.

| Table | New columns |
|---|---|
| `focus_sessions` | `focus_minutes`, `break_minutes`, `cycles`: empty unless it is a Pomodoro |
| `settings` | `pomodoro_focus`, `pomodoro_break`, `pomodoro_cycles`, `is_pomodoro` (which way the Start page opens) |

For a Pomodoro, `planned_minutes` is the focus time only, and `planned_end_at` is when all of it is over.

**No table for focus parts.** The version 2 plan had one. The parts follow from the start and the three numbers, so a second copy could only disagree.

## Lock module
The saved lock gets two numbers, focus and break length. Everything else follows from how much time has passed:

- **One rule, `partAt`, says which part it is and how long it lasts.** There is no saved "now it's a break", so a restart or a missed moment can't leave it in the wrong state.
- The internal timer and the end time stay as they are. That is why rules 182 and 183 need nothing special.
- A lock without these numbers is one long focus part. Normal locks, routines and an update during a lock go on unchanged.

| Part | What changes |
|---|---|
| `PomodoroRules.kt` (new) | `partAt`, focus time so far, next change |
| `LockStore.kt` | Saves the two numbers. The time in an ending is focus time only |
| `LockService.kt` | In a break: no cover, no timer. End times on the blocked page are those of the part |
| `LockNotifications.kt` | Two messages, each with and without sound. The running message says "Break" in a break |
| `PartAlarm.kt` (new) | An exact alarm at each change and 1 minute before a break ends, so messages come on time with the screen off |

## App
| Part | What |
|---|---|
| `src/lib/rules/pomodoro.ts` | Limits, times and texts, and the same parts as in Kotlin. Both are tested with the same examples |
| `src/lib/api/session-store.ts` | Starts and saves a Pomodoro |
| `src/lib/api/stats-store.ts` | Splits a Pomodoro into its focus parts |
| `src/features/start/` | Tomato button, Focus and Break cards, 4 cycle cards |
| `src/features/lock/` | Focus and break on the Lock page |

## How it is checked
A Pomodoro of 5 and 1 minutes with 2 cycles takes 11 minutes. The phone checks use it with sound off, and end it with "End test lock". The owner checks the message sounds.
