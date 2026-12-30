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
| 85 | Same time as the Lock screen | Pass by unit test. Both read the same end time |
| 88, 90 | Phone turned sideways | Pass. Timer reaches the corners, blocked page fits |
| 94 | Screen off and on | Pass. Timer is removed, comes back, and isn't on the PIN page |
| 88, 92 | Restart during a 35 min lock | Pass. Lock continued, right time, same place |
| 95 | 150% text | Pass, upright. Not seen together with sideways, because the phone turned itself upright |
| 95 | Screen reader | Not tried. Checked in the code only |

## Found and fixed
- **Clock was covered during a lock** (rule 79, Batch 3). Samsung's Clock doesn't count as built in on this phone. It is now known by name. The daily version 0.3.0 still has this problem.
- The timer first appeared 22 pixels too far right and moved back after half a second.
