# Version 2: design

Pages: `design/v2-pages.html`, dark and light. Open it in a browser.

## Style
- Big rounded cards on a warm dark or cream page. Numbers made of square blocks, 3 by 5, drawn by the app itself. Space Grotesk for text.
- The app's own orange, `#FF4D00`. Orange always means "now" or "chosen".
- Color is never the only sign: a chosen item is also filled or marked.
- Bottom bar: Start, Bags, Routines, Stats. The streak number at the top left opens the Streak page. Settings is at the top right.

## Data, migration step 3
| Table | Change |
|---|---|
| `focus_sessions` | Rebuilt: 1 to 720 minutes, up to 6 apps, source `pomodoro`, bag number, minutes added with +15 |
| `focus_blocks` | New: start and end of each focus part. Stats read this. Filled from old sessions |
| `parachute_events` | Rebuilt: new reason `streak` |
| `shield_events` | New: given or used, with the day it saved |
| `settings` | Chosen bag, Pomodoro choice, dim screen, last sound |

The migration comes in parts, with the batch that needs each part. Bags stay in the lock module, which needs them while the app is closed. Backup before each update: a copy of the old app file, and a test on a copy of real 0.4.0 data.

## Lock module
- Extending a lock: a new end time in one write, only later, never earlier.
- Pomodoro: the lock keeps its list of focus parts and breaks. "Is it locked now" follows from the list and the time, so a restart needs nothing special. The floating timer hides in a break, and a notice says when the phone locks again.
- Sounds: played by the lock service, so they go on when the app is closed.

## New parts
Pixel numbers and charts are drawn with `react-native-svg`, which is already in the app. Keeping the screen on uses Expo's own package. Nothing else is added.
