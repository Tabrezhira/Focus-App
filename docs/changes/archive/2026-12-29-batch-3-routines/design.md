# Batch 3: design

Layouts are in `design/wireframes/`: `customer-routines` and `customer-edit-routine`. Colors are in `ui-theme/theme.json`.

## Data
No migration. The `routines` table and the `routine_id` and `source` fields of `focus_sessions` exist since Batch 1.

A routine must start while the app is closed, and only the lock module runs then. So:

| What | Kept by |
|---|---|
| All routines | Database. This copy is always right |
| Routines that are switched on: id, name, days, times, and since when they count | Lock module, in storage it can read before the first unlock |
| Last start of each routine that was dealt with | Lock module. It stops a second start on the same day (70) |
| Locks that started by themselves | Lock module, until the app has saved them in the database |

- The app sends the whole list to the module after every change and each time it opens, so the two can't stay different.
- A start is saved in the same write as its lock. At the next opening the app first saves waiting starts, then waiting endings. Each has its own id, so doing it twice changes nothing.
- If the routine was deleted in the meantime, its session is saved without `routine_id`.

## Starting on time
1. The module sets one exact alarm, for whichever comes first: the 5-minute notice or the next start.
2. The alarm checks what is due, starts the lock, and sets the next alarm.
3. The same check runs after a restart, an app update, a change of clock or time zone, the end of any lock, and when the app opens.

- **Permission:** an app with Unrestricted battery may set exact alarms and start its service from them without a new permission ([AlarmManager](https://developer.android.com/reference/android/app/AlarmManager), [background starts](https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start)).
- **Kind of alarm:** `setExactAndAllowWhileIdle`. Android may delay a second one for up to about 15 minutes while the phone sleeps deeply, and the notice comes only 5 minutes before the start. Task 1 measures this on the phone. If it is late, the start uses `setAlarmClock`, which is never delayed but can show an alarm icon at the top of the screen.
- **Not found in Android's docs:** whether alarms survive an update, a force stop or a clock change. The checks in step 3 cover the first and last. After a force stop, only opening the app helps.

## Code
| Part | What |
|---|---|
| `RoutineRules.kt` | Next start, late start, once a day. No Android code, so every rule is unit tested |
| `LockStore.kt` | Also keeps the module's list, handled starts and waiting starts |
| `RoutineKeeper.kt` | Does what is due: starts, announces, sets the next alarm |
| `RoutineAlarm.kt` | Sets the alarm and receives it |
| `LockService`, `LockKeeper`, `RestartReceiver` | Run the check at the end of a lock and after a restart |
| `TimeWindow.kt` | Android's clock window for choosing times |
| `OpenApps.kt` | Adds the phone's Clock app (79) |
| `src/lib/rules/routines.ts` | Length, overlaps, templates, texts |
| `src/lib/api/routines.ts` | `getRoutines()` with `list`, `save`, `remove`, `setActive`, `sendAll` |
| `src/lib/api/session-store.ts` | Saves waiting starts before endings |
| `src/features/session/session-state.ts` | Also notices a lock that starts while the app is open |
| `src/features/routines/` | Both pages |

The next start is worked out only in Kotlin and overlaps only in TypeScript, so no rule exists twice.

## Pages
| Page | Main parts |
|---|---|
| `/routines` | A card for each routine with name, times, 7 days and switch. "New" button, empty text, bottom bar |
| `/routines/[id]`, and `/routines/new` | Templates (new only), name, 7 day buttons, start and end time, length text, problem text, Save, Delete (existing only) |
| `/`, Lock screen | Adds the routine's name |

All are inside the guard that closes other pages when a lock starts, like `/tower`.

## New libraries
None. Times are picked with Android's own clock window, opened by the lock module. It works with a screen reader and always shows 24 hours.

## MCP tools
None. The owner removed the MCP server.
