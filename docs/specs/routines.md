# Routines: how they work now

From Batch 3, approved by the owner on 2026-12-29. **P** means the rule should also be checked on the phone. The owner skipped some of those checks: `docs/DEVELOPMENT.md` lists what was not seen on a phone.
The numbers are kept from the change folder, because tests and commits refer to them.

## Making a routine
56. **A routine needs at least one day.** Otherwise: "Choose at least one day".
57. **It lasts 15 minutes to 12 hours.** Example: 09:00 to 09:10 → "Must be 15 minutes or longer". 09:00 to 08:00 → "Must be 12 hours or shorter".
58. **An end time earlier than the start is on the next day.** The chosen days are the days it starts. Example: 22:30 to 07:00 on Friday → locked until Saturday 07:00.
59. **Two routines that are switched on can't overlap,** also past midnight and from Sunday to Monday. Example: "Overlaps Deep Work Morning". One may start at the minute another ends. This is checked when saving and when switching on.
60. **A template fills in the name, days and times,** and everything can still be changed. Study Sprint is Monday, Wednesday and Friday 15:00 to 16:30, Deep Work Morning is Monday to Friday 09:00 to 11:00, Digital Sunset is every day 22:30 to 07:00.
61. **An empty name becomes "Focus Block".** A name has at most 40 characters.
62. **The page says how long it locks and when.** Example: "Locks for 1 h 30 min, Monday to Friday".
63. **Deleting asks first.** Its past sessions stay.
64. **With no routines, the page says "No routines yet. Add one and your phone locks by itself."**

## The page
From Batch 7, approved by the owner on 2026-12-31.

162. **Your routines are at the top as tabs, with a plus for a new one.** With more than 3 you can slide them sideways. The page opens on the routine that starts next. P
163. **Tapping a day switches it, and sliding a ruler changes the time in steps of 5 minutes.** Tapping the time opens Android's clock for an exact minute. The big numbers and the line of the day follow at once. P
164. **Changes are saved with Save,** and only if rules 56, 57 and 59 are met. Otherwise the page says why.
165. **The On switch works at once,** also with other changes not saved yet. It then switches the saved routine. P
166. **Leaving with changes asks first:** "Save your changes?" with Save and Don't save. If a lock starts, unsaved changes are dropped. P
167. **The plus offers an empty routine or a template.** Nothing is saved before Save.
168. **Tapping the name lets you change it or delete the routine.** Deleting asks first, as in rule 63.
169. **All other rules for routines stay,** 56 to 83. A changed routine starts at its next start time, never in the middle.

## Starting
65. **A routine starts by itself within 10 seconds of its start time,** with the app closed, the screen off and battery saver on. P
66. **5 minutes before, a notification says so.** Example: "Deep Work Morning starts at 09:00". Not if the routine was saved or switched on in those last 5 minutes. P
67. **It uses the bag that is chosen at that moment** (rule 115).
68. **A late start locks for the time that is left,** if that is at least 5 minutes. Example: phone off at 09:00, on at 10:00 → locked until 11:00. P
69. **During a dial session, the routine waits and starts right after it,** under rule 68. "Session complete" is then not announced as "Your phone is open again". P
70. **Each routine starts at most once for each chosen day.** Example: parachute at 09:40 → the phone stays open, and it starts again on its next day. A parachute during a dial session also cancels a routine that is waiting. P
71. **A new, changed or switched-on routine starts at its next start time,** never in the middle.
72. **If Usage access or Display over other apps is off, it doesn't start,** and a notification says which one to turn on. If it is turned on and Focus App is opened before the end, the rest starts under rule 68. P
73. **After a restart, an update or a change of the clock or time zone, the next start is still right.** Times are the phone's local time. P
74. **A routine that is switched off or deleted never starts.** P
83. **If Android refuses to start a routine, a notification says so.** This happens when Unrestricted battery is off. Example: "Deep Work Morning didn't start. Open Focus App to start it." Opening the app starts the rest under rule 68. P

## During and after
75. **A routine is a normal lock.** Rules 11 to 24 and the parachute rules apply. The Lock screen shows its name. If Focus App is open when it starts, the Lock screen appears within 1 second. P
76. **Routines can't be switched off, changed or deleted during any lock,** because only the Lock screen can be opened. P
77. **A routine is saved even if Focus App was closed from start to end.** Example: 3 routines ran since the app was last opened → 3 sessions and their days are saved, and the newest result shows. P
78. **It counts for the day it started, with the time it really locked.** Example: a late start at 10:00 until 11:00 → 60 min.

## Everywhere
79. **The phone's Clock app is always open and is not in the list of apps for a bag.** A ringing alarm can be stopped during any lock. This adds to rules 4 and 12. P
80. Replaced by rule 106 in `start.md`. The back button on Routines goes to Start. P
81. **Updating from Batch 2 keeps all data,** also during a lock. P
82. **The new pages follow rules 52 and 53:** a screen reader reads days and switches as text, and everything fits at 360 dp with 150% text, in light and dark. P

## What can still get around a routine
- Switching it off before it starts.
- Moving the phone's clock past it, turning off a permission, or a force stop.
