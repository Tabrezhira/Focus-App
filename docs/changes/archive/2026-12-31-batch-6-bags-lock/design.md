# Batch 6: design

Pages: "Bags", "Lock" and "Done" in `design/v2-pages.html`. The Lock page has no sound card yet, so the end time and the parachutes share that row.

## Data, migration step 4
- `focus_sessions` gets 2 columns: `added_minutes` (0 to 60, in steps of 15) and `bag` (1 to 3, empty for old sessions).
- `parachute_events` is made again, with the new reason `streak` and `earned_on`, the day it was earned. That day can appear only once.
- All rows are copied and counted, as in step 3.

## Lock module
| Part | Change |
|---|---|
| Bags | 3 saved lists and the chosen number, next to today's list. The old list becomes Bag 1 at the first start |
| Copy for restarts | The chosen bag's apps, as today, because they can't be read before the first unlock |
| `extendLock(id)` | Reads, checks and saves the new end in one step: right lock, not from a routine, time left, used fewer than 4 times. Moves both saved end times, the length and the count together |
| Service | Is told about the new end, so the notification changes. The check twice a second reads the saved lock, as now |
| Endings | Also carry the full length and the added minutes, so the app saves the right numbers after it was closed. Endings saved by 0.5.0 can still be read |

## App
| Part | What |
|---|---|
| `src/features/bags/` | Replaces `suitcase/`. Three tabs, 6 places, the same list to choose from |
| `src/features/lock/` | New layout. The ring of dots becomes a square one around the seconds |
| `src/components/slide-button.tsx` | Can also go from right to left. `hold-button` is removed |
| `src/features/session/done-screen.tsx` | Replaces the result page |
| `src/lib/rules/parachutes.ts` | Earning with a streak. Given in the same save as the day itself, or not at all |

## Not touched
How apps are blocked, permissions, how routines start, the floating timer.
