# Floating timer: how it works now

From Batch 4, approved by the owner on 2026-12-30. **P** means the rule should also be checked on the phone. Not tried there: the timer during a real call, and a screen reader.
The numbers are kept from the change folder, because tests and commits refer to them.

## The floating timer
84. **During a lock, a small countdown shows on top of packed apps, the home screen and Clock.** Example: 25 min lock, open a packed app → 24:50, 24:49, 24:48. P
85. **It shows the same time as the Lock screen,** at most 1 second apart. From 3 hours it shows hours, like the Lock screen. P
86. **It is hidden in Focus App, during phone calls and in phone Settings.** Also in split screen if one of the two is such an app. P
87. **It appears within about 1 second after an allowed app opens,** and goes away when the lock ends, for any reason. P
88. **It can be dragged, and stays where it was put,** also in the next lock and after a restart. It always stays fully on the screen, also after turning the phone. P
89. **A tap opens the Lock screen.** It has no other action, and can't be closed during a lock. P

## The page over a blocked app
90. **It shows the countdown too,** above the time the lock ends. Example: "24:48" and "You're focusing until 17:24." Only this countdown shows there, not the floating one. P

## Settings
91. **"Floating timer" is a switch in Settings, on from the start.** Off hides the floating timer. The countdown on the page over a blocked app stays. P
92. **Updating keeps all data,** and the switch is then on. P

## Everywhere
93. **Blocking doesn't get weaker or slower.** If the timer can't be shown, the lock goes on without it. P
94. **It stops counting while the screen is off,** to save battery, and is right again when the screen turns on. P
95. **A screen reader can read it, but it doesn't speak every second.** It fits with 150% text and is readable on light and dark apps. P
