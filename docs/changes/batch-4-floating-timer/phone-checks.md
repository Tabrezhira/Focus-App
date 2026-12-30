# Batch 4: phone checks

Owner's phone, Android 17, silent test locks on 2026-12-30. No sound or vibration was tested.

| Rule | Check | Result |
|---|---|---|
| 84 | Timer on Play Store, home screen and Clock, counting down | Pass. Clock was covered at first, fixed, see below |
| 86 | Hidden in Focus App, Phone and phone Settings | Pass. Not tried during a real call |
| 86 | Split screen: Play Store with Settings, and with Clock | Pass. Hidden, and shown |
| 87 | Time until it appears | Pass. 1.1 s on the Play Store including the app's own start, 0.4 s on the home screen |
| 87 | Gone when the lock ends | Pass, ended with "End test lock" |
| 88 | Dragged to corners and past the edge, kept in the next lock and after an update | Pass |
| 89 | Tap opens the Lock screen | Pass |
| 90 | Countdown on the page over a blocked app | Pass |
| 91 | Switch off: no timer, countdown on the blocked page stays | Pass |
| 92 | Update from the Batch 3 version keeps parachute, Suitcase and dial | Pass |
| 93 | Time until Chrome is covered, 4 times | Pass. 0.5 to 0.7 s. Before: 0.6 and 1.8 s |
| 85 | Same time as the Lock screen, side by side | Only by unit test. Both use the same source |
| 88, 90 | Phone turned sideways | Not done yet |
| 94 | Screen off and on | Not done yet |
| 88, 92 | Restart | Not done yet |
| 95 | 150% text | Not done yet |

## Found and fixed
- **Clock was covered during a lock** (rule 79, Batch 3). Samsung's Clock doesn't count as built in on this phone. It is now known by name. The daily version 0.3.0 still has this problem.
- The timer first appeared 22 pixels too far right and moved back after half a second.
