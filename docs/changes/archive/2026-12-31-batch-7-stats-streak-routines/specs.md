# Batch 7: rules

Every rule gets a test where it can run without a phone. **P** means it is also checked on the phone. Rule 139 was the last one.

## Stats
140. **Day shows 24 hours, Month its days, Year its 12 months.** Stats opens on today, with the current hour chosen. Replaces rules 42 and 44. P
141. **The dial chooses one bar, and the text says what it is.** Example: "15:00 · 25 min", "Dec · 541 min". The chosen bar is orange. P
142. **The arrows go one day, month or year back or forward,** from the first lock to today. At either end that arrow is switched off. P
143. **The row between the arrows shows the total of that time.** Example: "Today · 1 h 45 min".
144. **Time is shown in the hour it happened, also over midnight.** Example: 23:30 to 00:30 → 30 min on each day. Replaces rule 43.
145. **The totals of day, month and year agree.** Example: the days of December together are December in the year. Totals are counted in seconds, so the bars, rounded down to minutes, can add up to a little less.
146. **Locks that ended early count with the time so far.** A running lock is not counted.
147. **With no locks yet, the page says "Finish a lock to see your time here."**

## Shields
148. **Every 7th day in a row gives 1 shield, and you can hold 3.** It is given in the same save as the day and the parachute, and only once. Holding 3 → still 3.
149. **A missed day uses 1 shield by itself.** Example: streak 9, one shield, Tuesday missed → on Wednesday still 9. With none left the streak starts at 0.
150. **A saved day keeps the streak but is not counted.** Example: streak 9, Tuesday saved, a lock on Wednesday → 10.
151. **The oldest missed day goes first.** Example: one shield, Monday and Tuesday missed → Monday is saved, and the streak ends on Tuesday.
152. **A day is missed only when it is over.** If a lock that started that day still runs, the app waits for its end.
153. **It makes no difference when the app is opened.** Example: routines on Monday and Wednesday ran while the app was closed → both days are saved first, then the shield is used for Tuesday.
154. **With a streak of 0, no shield is used.**
155. **Days missed before the first shield was earned are never repaired.**

## Streak page
156. **It shows the days in a row, a square for each, the first day and the shields.** Example: "Since 22 December 2026", "2 of 3". Up to 70 squares are shown, today is marked. P
157. **It says when a shield saved a day of this streak.** Example: "A shield saved 5 January".
158. **Best day, total time, average a day and longest streak.** The first three count time like rule 144. The average is the total divided by the days since the first lock, today included. Replaces rules 40, 41 and 44.
159. **With a streak of 0 it says "Finish a lock of 5 minutes or more to start a streak".**
160. **The streak at the top of each page and on the Done page opens it.** Stats in the bottom bar opens Stats. Replaces the Tower, rules 34 to 38. P
161. **The Done page says when you earned a parachute or a shield,** and marks saved days in the week.

## Routines
162. **Your routines are at the top as tabs, with a plus for a new one.** With more than 3 you can slide them sideways. The page opens on the routine that starts next. P
163. **Tapping a day switches it, and sliding a ruler changes the time in steps of 5 minutes.** Tapping the time opens Android's clock for an exact minute. The big numbers and the line of the day follow at once. P
164. **Changes are saved with Save,** and only if rules 56, 57 and 59 are met. Otherwise the page says why.
165. **The On switch works at once,** also with other changes not saved yet. It then switches the saved routine. P
166. **Leaving with changes asks first:** "Save your changes?" with Save and Don't save. If a lock starts, unsaved changes are dropped. P
167. **The plus offers an empty routine or a template.** Nothing is saved before Save.
168. **Tapping the name lets you change it or delete the routine.** Deleting asks first, as in rule 63.
169. **All other rules for routines stay,** 56 to 83. A changed routine starts at its next start time, never in the middle.

## Everywhere
170. **All new pages follow rules 108 to 110.** With a screen reader, the dial and the rulers move with up and down, and each bar is read as text. P
171. **Updating keeps all sessions, streak days, parachutes, routines, bags and settings,** also during a running lock. P
172. **Blocking and the start of routines don't change.** Rules 11 to 16 and 65 are checked again on the phone, without sound. P
