# Start page, bars and look: how it works now

From Batch 5, approved by the owner on 2026-12-31. **P** means the rule is also checked on the phone.
The numbers are kept from the change folder, because tests and commits refer to them.

## Choosing a length
96. **1 minute to 12 hours.** The slider goes from 1 to 180 minutes, Custom from 1 minute to 12:00. Replaces rule 7. Example: Custom 7:30 → the clock shows 07:30.
97. **15, 45 and 3 hours choose that length with one tap,** and the chosen one is filled. If the length matches none of them, Custom is filled and shows it. Example: slide to 50 → Custom is filled and shows 0:50. P
98. **The arrows change it by 1 minute, and holding one keeps going.** Above 180 minutes the slider stays at its end and the arrows still work. P
99. **The clock, the slider and the chosen card always show the same length.** P
100. **The last length is remembered,** as in rule 8, also a custom one.
101. **The page shows when the phone opens again.** Example: 22:00 with 3 hours → "Opens at 01:00 tomorrow".

## Slide to start
102. **The lock starts only when the slider reaches the end.** Letting go earlier moves it back and starts nothing. P
103. **A screen reader gets it as a button, "Start 45 minute lock".** P
104. **One slide starts one lock,** and nothing starts in the first half second after the page appears, as in rule 55. P

## Streak
105. **A finished lock of 5 minutes or more makes a streak day.** Shorter ones count for time and sessions only, and the result says "Locks of 5 minutes or more count for your streak". Days earned before stay.

## Moving around
106. **The bar has Start, Bags, Routines and Stats, on those four pages.** Each has a name for a screen reader, and the open one is filled. Replaces rules 49 and 80. P
107. **The top shows the streak, the parachutes and Settings.** Tapping the streak opens the Streak page. P

## Look
108. **Every page uses the new style in dark and light,** also Allow access, Settings, sheets, the page over a blocked app and the floating timer. P
109. **Text is easy to read everywhere:** contrast of at least 4.5 to 1, and 3 to 1 for large numbers and signs. Checked by a test on the colors.
110. **All fits at 360 dp wide with 150% text.** The big square numbers don't grow with the text size, but a screen reader reads them as text. P

112. **Gray lines fill the slider past both ends.** They can't be reached. Asked by the owner on 2026-12-31. P

## Data
111. **Updating keeps all sessions, streak days, parachutes, routines, packed apps and settings.** Tested on 0.4.0 data. P
