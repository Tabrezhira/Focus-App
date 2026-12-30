# Batch 4: design

## Data
- One new column, added in migration step 2: `settings.floating_timer`, 1 is on, default 1.
- The lock module keeps its own copy of the switch and the timer's place, in the storage it can read before the first unlock. The app sends the switch each time it opens and when it changes.

## Code
| Part | What |
|---|---|
| `FloatingTimer.kt` | Draws, moves and removes the small window. Plain Android views, like the cover |
| `TimerRules.kt` | When it shows, its text, and keeping it on the screen. No Android code, so it is unit tested |
| `LockService.kt` | After each check, tells the timer to show or hide. A failure in the timer never reaches the blocking |
| `BlockedCover.kt` | Adds the countdown |
| `settings` in `src/lib/` | Reads and saves the switch |
| `src/features/settings/` | The switch |

- The text changes on its own once a second. The check for blocked apps stays at twice a second.
- The window is only as big as the countdown, and never takes the keyboard's focus.
- Before the first unlock after a restart it doesn't show.

## Look
Dark pill, light numbers in the app's number font, a thin border so it stands out on dark apps, and an orange dot. At least 48 dp high to touch. It starts at the top right, below the status bar.

## Not touched
How a lock starts, ends, is saved, or blocks apps.
