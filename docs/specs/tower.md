# Tower: how it works now

From Batch 2, approved by the owner on 2026-12-29. **P** means the rule is also checked on the phone.
The numbers are kept from the change folder, because tests and commits refer to them.

## Tower
34. **One floor for each day with a finished session, newest on top.** Example: finished sessions on 3, 4 and 6 January → 3 floors, and Floor 3 (6 January) is on top. P
35. **A missed day never removes a floor.** It is not shown as a gap.
36. **All floors can be reached by scrolling.** Example: 400 floors → the page still opens quickly, and Floor 1 is at the bottom. P
37. **The card says if today has its floor.** Example: "Today done", or "No floor yet today".
38. **With no floors, the card says "Finish one session to build your first floor."** and has a "Start focusing" button. The numbers and chart still show time from sessions that ended early.

## Numbers
39. **The streak is the number of days in a row with a floor, up to today or yesterday.** Example: floors on 3, 4 and 5 January. On 6 January → 3 days. On 7 January, with none on the 6th → 0 days.
40. **Total is all time focused,** also from sessions that ended early or were interrupted. Hours are rounded down to one decimal. Under 1 hour it is in minutes. Example: 45 min finished and 20 min with a parachute → "1.0 h".
41. **Sessions shows finished and all.** Example: 19 finished and 2 ended early → "19 of 21". A running session is not counted.

## Last 7 days
42. **The chart shows today and the 6 days before it, today on the right.** Each bar is the time focused that day, with the minutes above it, and the longest day has the tallest bar. P
43. **A session counts for the day it started,** as in rule 23. Example: 23:30 to 00:30 → 60 min on the first day.
44. **The average covers the last 7 days, or the days since the first session if that is shorter.** A day without a session counts as 0. Example: first session yesterday with 60 min, none today → 30.

## After a session
45. **The first finished session of a day shows its floor and the streak.** Example: "Floor 6 added to your Tower" and "Streak: 6 days".
46. **A later one that day says "Today's floor is already built",** with the streak. If the session started yesterday, it says "That day's floor is already built". P
47. **A session that ended early or was interrupted shows no floor and no streak.**
48. **"See my Tower" closes the result and opens the Tower. "Done" goes to the dial.** With a permission turned off, there is only "Done", because the Tower can't open then. P

## Moving around
49. **The bottom bar has Focus, Tower and Routines,** on those three pages only (rule 80). The back button on the Tower goes to the dial. P
50. **The Tower can't be opened during a lock.** If a lock starts, the Lock screen shows. P
51. **The Tower is up to date each time it opens,** also after midnight with the app still open.
55. **A quick double tap never starts a lock.** Added after the review. Taps in the first half second after a page appears do nothing on "Start session" and the bottom bar. Example: double tap "Done" on a result → the dial shows, and no lock starts. P

## Everywhere
52. **A screen reader reads the tower, the numbers and the chart as text.** Example: "Monday, 45 minutes". Color is never the only sign. P
53. **Everything fits at 360 dp wide with 150% text, in light and dark.** P
54. **The new floor's movement is off when the phone asks for less animation.** P
