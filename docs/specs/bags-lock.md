# Bags, Lock page and Done page: how they work now

From Batch 6, approved by the owner on 2026-12-31. **P** means the rule should also be checked on the phone. `docs/DEVELOPMENT.md` lists what was not seen on a phone.
The numbers are kept from the change folder, because tests and commits refer to them.

## Bags
113. **There are 3 bags with at most 6 apps each.** Example: a seventh → "This bag is full. Remove one app to add another." Replaces rule 3. The same app may be in more than one bag. P
114. **The bag that is open on the Bags page is the chosen one,** also after closing the app. The Start page shows its name and number of apps. P
115. **A lock uses the chosen bag, and it can't change until the lock ends.** A routine uses the bag that is chosen when it starts, also right after a restart. P
116. **After the update, your packed apps are in Bag 1 and Bag 1 is chosen.** Bags 2 and 3 are empty. P
117. **Rules 4, 5 and 10 count for every bag:** always-open apps are not in the list, uninstalled apps leave, and an empty bag is allowed.

## Lock page
118. **It shows hours and minutes, seconds, the end time, parachutes, the packed apps and Phone.** The time agrees with the floating timer to within 1 second. A routine also shows its name. P
119. **+15 min makes the lock 15 minutes longer, 4 times at most.** Example: ends 10:00, used twice → ends 10:30. Four squares show how many were used. P
120. **It needs two taps within 3 seconds.** One tap changes nothing. P
121. **The new end is saved before it shows.** It stays after closing the app and after a restart, and the notification and the blocked page show it too. P
122. **The end can only move later, never earlier.** If the lock ends at the same moment as the tap, it stays ended.
123. **A longer lock counts all its time.** Example: 45 min with 2 × 15 → 75 min, also if the app was closed at the end. A lock of 3 min with 1 × 15 counts for the streak.
124. **There is no +15 min in a lock from a routine.**
125. **A routine that becomes due in the added time waits,** as with any lock (rule 68).

## Slide to exit
126. **Sliding all the way uses 1 parachute and ends the lock.** Letting go earlier uses nothing. Replaces rules 27 and 28. P
127. **With none left the slider doesn't move,** and the page says how to get one: "Next one: 4 more days in a row, or 1 February".
128. **With a screen reader it is a button that asks a second time.**

## Earning parachutes
129. **Every 7th day in a row gives 1 parachute, and you can hold 3.** Example: day 7 → 1 more. Day 14 with 3 held → still 3. Replaces rule 25. Rule 26 stays: 1 on the 1st of the month if you have none.
130. **Each such day gives it only once,** also with several sessions that day, or if the app stops halfway.
131. **Days saved later count in their order.** Example: routines on days 6 and 7 ran while the app was closed → at the next opening both are saved, and the parachute is given.
132. **The Done page says when you earned one.**

## Done page
133. **A finished lock shows DONE, one that ended early shows ENDED,** with the reason in words below it. P
134. **It shows minutes of this session, minutes of today, the streak and this week.** Monday to Sunday, with days that count filled and today marked. P
135. **Share opens Android's share window with one line of text.** It is only there after a finished lock. Nothing is sent by the app itself. P
136. **The tick goes to Start, and the streak opens the Streak page (rule 160).** With a permission turned off, the streak can't be tapped. Replaces rule 48.

## Everywhere
137. **All new pages follow rules 108 to 110,** and a screen reader reads every number with its meaning. P
138. **Updating keeps all sessions, streak days, parachutes, routines, packed apps and settings,** also during a running lock. P
139. **Blocking doesn't get weaker or slower.** Rules 11 to 16 are checked again on the phone. P
