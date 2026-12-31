# Batch 7: design

Pages: "Stats, year", "Stats, day", "Streak" and "Routines" in `design/v2-pages.html`.

## Data, migration step 5
One new table, nothing existing is changed.

`shield_events`: `id`, `change` (1 or -1), `reason` (`streak` or `used`), `earned_on` and `saved_day` (each day can appear only once), `created_at`. The number of shields is the sum of `change`.

The version 2 plan also had a table for focus parts. It moves to Batch 8, because only Pomodoro needs it. Until then, a session's time runs from its start for as long as it was focused.

## App
| Part | What |
|---|---|
| `src/lib/rules/stats.ts` | Splits time over hours, days and months by the phone's clock. Labels, totals and first and last period |
| `src/lib/rules/shields.ts` | Which missed days are saved, and when a shield is earned |
| `src/lib/rules/streak.ts` | From `tower.ts`: streak with saved days, longest streak, first day |
| `src/lib/api/session-store.ts` | Order in one save: missed days before this day, the day, parachute, shield. After all endings: missed days up to yesterday |
| `src/lib/api/stats-store.ts` | Reads only the sessions of the shown period. Replaces `tower-store.ts` |
| `src/components/dial.tsx` | The round dial. Turning it moves one bar at a time |
| `src/components/time-ruler.tsx` | A lying ruler, 00:00 to 23:55 |
| `src/features/stats/`, `src/features/streak/` | New pages `/stats` and `/streak`. `src/features/tower/` is removed |
| `src/features/routines/` | One page at `/routines`. The edit pages are removed |

The dial and the rulers use the same click and vibration as the Start page, and the same switch in Settings turns them off. The owner checks those.

## Lock module
No change.
