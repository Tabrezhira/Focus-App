# Focus App: development

Status: Draft 2 · 2026-12-29

## Batch plan

| Batch | What | Status | Change folder | Change folder approved | Owner approved |
|---|---|---|---|---|---|
| 0 | Setup, tests, first install, and a blocking test on the owner's phone | Done | None needed | n/a | Yes, 2026-12-29 |
| 1 | Lock and Settings | Done | `docs/changes/archive/2026-12-29-batch-1-lock/` | Yes, 2026-12-29 | Yes, 2026-12-29 |
| 2 | Tower | Done | `docs/changes/archive/2026-12-29-batch-2-tower/` | Yes, 2026-12-29 | Yes, 2026-12-29 |
| 3 | Routines | Done | `docs/changes/archive/2026-12-29-batch-3-routines/` | Yes, 2026-12-29 | Yes, 2026-12-29, with rule 83 and some phone checks skipped |
| 4 | Floating timer | Done | `docs/changes/archive/2026-12-30-batch-4-floating-timer/` | Yes, 2026-12-30 | Yes, 2026-12-30 |
| 5 | New look and Start page | Done | `docs/changes/archive/2026-12-31-batch-5-new-look/` | Yes, 2026-12-31 | Yes, 2026-12-31 |
| 6 | Bags, Lock page, earned parachutes, Done page | Done | `docs/changes/archive/2026-12-31-batch-6-bags-lock/` | Yes, 2026-12-31 | Yes, 2026-12-31 |
| 7 | Stats, Streak page with shields, Routines page | Done | `docs/changes/archive/2026-12-31-batch-7-stats-streak-routines/` | Yes, 2026-12-31 | Yes, 2026-12-31 |
| 8 | Pomodoro | Building | `docs/changes/batch-8-pomodoro/` | Yes, 2026-12-31 | No |
| 8b | Smooth motion | Built, being checked | `docs/changes/smooth-motion/` | 2026-12-31 | No |
| 9 | Dim screen and sounds | Planned | `docs/changes/v2-new-look/` | Overall plan, 2026-12-31 | No |

Batch 0 tests blocking first because it is the biggest risk. If it isn't reliable on the owner's phone, stop and show the owner the options before Batch 1.

## Definition of done
- Every rule in the change folder has a passing test.
- Lint, types, tests and the build pass, and a separate review is done.
- The phone checklist passes on the owner's phone.
- Docs, `PROGRESS.md` and the screen map are up to date.
- The owner has tried the test version and approved it.

## Features
- **Completed:** Lock, Settings, Tower, Routines and the floating timer. Rules are in `docs/specs/`.
- **Pending:** version 2, Batches 7 to 9. Payments and the Play Store come after it. Version 0.4.0 has everything.

## Known issues
- If the phone's text size is changed while the floating timer shows, the timer keeps its old size until it is shown again.
- **Version 0.3.0 covers the phone's Clock app during a lock,** although rule 79 says it stays open. Found on 2026-12-30 and fixed for 0.4.0.
- **After a restart, apps can be used for about 12 seconds** after the PIN is entered. It was 53 seconds. The lock now starts before the PIN, but the phone is so busy just after unlocking that one check took 9.5 seconds.
- **After an update during a lock, Android can be late in telling the app.** Once, YouTube was open for about 10 seconds until Focus App was opened. In the other tries the lock was back in about a second. Only installing an update does this.
- Now and then a check comes up to 2 seconds late while the phone is busy, so a blocked app can show for about 2 seconds.
- Android 10 can't tell the app about a force stop. There, the lock continues when the app is opened. The owner's phone has Android 17.
- In split screen next to Focus App, a blocked app that opens a second copy of its own page may be uncovered. Full screen is not affected. Not seen on the phone.
- **Never install the daily version 0.1.0.** It has the double tap problem below. It was replaced by 0.2.0 on 2026-12-29 and its file was taken off GitHub.
- The daily version 0.7.0 was installed over 0.6.0 on 2026-12-31. It opens with its data. No lock was tried with this exact file.
- The daily version 0.4.0 was installed over 0.3.0 on the owner's phone on 2026-12-30 and opens on the dial. A lock was not tried with this exact file yet.
- Up to version 0.2.0 the phone's Clock app is covered during a lock. A ringing alarm can still be stopped: tried on the phone on 2026-12-29, its popup and its full page with the screen off both show above the cover. Rule 79 opens the Clock app too.
- If a lock of 5 minutes or more finishes while the phone's date is wrong, that day counts, and shields can be used up for the days before it. Only looking at the app with a wrong date uses up nothing.
- If the default phone app is changed during a lock, the new one is blocked until the lock ends. Emergency calls and the old one still open.

**Fixed on 2026-12-29**
- Found by the separate review of Batch 2:
  - A quick double tap on Done could also hit Start session on the dial and start a lock. It happened 3 out of 3 times on the phone, and Batch 1 had it too.
  - A permission that was off for a moment during a lock led to Allow access afterwards, although everything was on.
  - "See my Tower" did nothing while a permission was off. It is hidden then.
  - The result kept saying "today" if it stayed open until the next day.
  - Back closed the app if the Tower was opened by a link while the app was closed.
- Found by the separate review of Batch 1:
  - An app that was open before a restart could count as "on screen" for the whole lock, so that even the home screen was covered.
  - The same could happen if an app was closed just before the screen was off for more than 10 seconds.
  - Changing the clock and then restarting could end the lock early or make it longer.
  - A lock that failed to start could come back later without a session.
  - A packed app that became the default keyboard or phone app made the Suitcase impossible to change.
  - Phone counted as open for a moment after it was closed, which could uncover the app next to it.
  - A result could be skipped if the timer ended at the very moment the app opened.
- Split screen got around the lock, because it only followed the last app touched. It now follows every app on screen.
- Settings search was blocked. It is a separate app on this phone.

**Not checked yet**
- The floating timer during a real phone call, with a screen reader, and with large text while the phone is sideways.
- Apps in Secure Folder or Dual Messenger may not be covered, because Android treats them as another user's.
- The Stop button in Android's list of active apps may end the lock.
- A small floating video (picture in picture) from a blocked app may stay visible during a lock.

## Technical decisions

| Date | Decision | Why |
|---|---|---|
| 2026-12-29 | Personal use on one Android phone. No website, Heroku, Sentry, stores or iPhone | Owner |
| 2026-12-29 | No login, no admin, no server, no MCP server | Owner. There is no central data |
| 2026-12-29 | One repo, `focus-app-mobile`, holds the app, docs and design | There is no website any more |
| 2026-12-29 | No `/dev` page. Progress is in `PROGRESS.md` | It needed the website |
| 2026-12-29 | SQLite on the phone | Works offline and handles totals and streaks well |
| 2026-12-29 | Usage access plus a cover page first, accessibility service only as backup | It can't read the screen |
| 2026-12-29 | Google cloud backup off | Focus data stays on the phone |
| 2026-12-29 | Test version and daily version side by side | Testing never touches real history |
| 2026-12-29 | Parachutes: 1 to start, 1 refill per month, at most 1 held | Owner |
| 2026-12-29 | One finished session of any length earns the day's floor | Owner |
| 2026-12-29 | Time before a parachute counts towards totals, but earns no floor | Owner |
| 2026-12-29 | Phone is never blocked and there is no other exit without a parachute | Owner. Safety |
| 2026-12-29 | A session is counted on the day it started | Overnight routines need one clear day |
| 2026-12-29 | Routines last at least 15 minutes | Keeps schedules simple. Can be lowered, since the iPhone limit no longer applies |
| 2026-12-29 | Near-black text on orange, darker muted text, smallest text 12 | Readability |
| 2026-12-29 | Test version is a release build | Blocking is tested the way the daily version will run |
| 2026-12-29 | Only 64-bit ARM is built | Modern Android phones use it. Builds are faster |
| 2026-12-29 | Android builds use Java 17 | Already on this Mac, next to Java 25 |
| 2026-12-29 | Blocking test screen in Batch 0, removed in Batch 1 | Checks the biggest risk first |
| 2026-12-29 | Test phone: Samsung Galaxy A17 (SM-A176B), Android 17 | Owner's phone, read over USB |
| 2026-12-29 | Helper packages (Worklets, Reanimated and others) pinned in `package.json` | pnpm picked versions newer than Expo 58 supports, and the build failed |
| 2026-12-29 | Added `expo-build-properties` | Sets Android 10 as the oldest version |
| 2026-12-29 | Daily version is signed with a key kept in `../signing/`, outside git | Updates need the same key |
| 2026-12-29 | If Phone was the last app opened, the screen is never covered | Emergency calls matter more than a perfect lock |
| 2026-12-29 | Added `expo-sqlite` | Tables on the phone, as approved in the Batch 1 design |
| 2026-12-29 | A force stop is read from Android's own record of why the app stopped | Swiping the app away or updating it must not end a lock |
| 2026-12-29 | After a force stop, the time counts up to the last save, at most 10 seconds earlier | The exact moment isn't known |
| 2026-12-29 | A parachute pulled when the time is already up isn't used | The session is finished |
| 2026-12-29 | The test screen from Batch 0 stays until task 14, with buttons for sessions and the Suitcase | Tries the new parts on the phone before the real screens exist |
| 2026-12-29 | Added `@expo-google-fonts/space-grotesk` and `@expo-google-fonts/jetbrains-mono` | The approved fonts, built into the app |
| 2026-12-29 | Added `expo-navigation-bar` | The phone's button bar stayed light in the dark theme |
| 2026-12-29 | Added `react-native-svg` and `expo-audio` | Icons and the countdown ring, and the dial's click. The microphone is switched off in `app.config.ts` |
| 2026-12-29 | Left out `expo-haptics`, `react-native-gesture-handler` and `react-native-reanimated` | This phone's motor ignores the ready-made tick effects, and Android's own scrolling and animation are enough for the dial and the hold button |
| 2026-12-29 | Dial, Lock screen, result and Allow access share the start page `/` instead of having their own routes | A jump between pages can get lost while others are closing. This way the Lock screen always shows during a lock |
| 2026-12-29 | The Lock screen also stays when a permission is turned off during a lock | A notification already leads to the setting. Before, Allow access would have hidden the countdown |
| 2026-12-29 | The parachute is used when the finger lifts after a full 1.5 s, not at 1.5 s | A button that disappears under a finger made the app miss the next tap |
| 2026-12-29 | If the clock changes during a lock, the saved end time moves with it | A restart uses the saved end time |
| 2026-12-29 | All times are shown as 24-hour, also on the blocked app page | The app used two styles for the same lock |
| 2026-12-29 | Muted text on the light theme is `#666661` | `#6B6B66` was too faint on the dial's grey |
| 2026-12-29 | The chart shows the minutes above each bar | Owner. The height alone is only a guess |
| 2026-12-29 | Start session and the bottom bar ignore taps in the first half second after their page appears | A double tap must never start a lock that can't be cancelled |
| 2026-12-29 | The bottom bar is our own small part, not a library's tabs | The start page must keep deciding between Lock screen, result and dial |
| 2026-12-29 | Only Usage access and Display over other apps can end a lock when turned off | Owner. Blocking works without the other two |
| 2026-12-31 | `focus_sessions` already accepts the source `pomodoro` | The table is rebuilt only once for version 2 |
| 2026-12-31 | Links between tables are off while the tables change, and checked before each step is saved | Dropping a table would empty every link to it |
| 2026-12-31 | The slide button starts the lock when the finger lifts | A button that disappears under a finger makes the app miss the next tap |
| 2026-12-31 | A session keeps its chosen length and its added minutes apart | The chosen length has a limit of 12 hours, and history shows both |
| 2026-12-31 | The chosen bag's number is kept in the storage that opens before the first unlock | A routine may start right after a restart |
| 2026-12-31 | Bag 1 keeps the old name of the list in storage | Nothing has to be moved, so nothing can get lost |
| 2026-12-31 | The parts of a Pomodoro are worked out from the time that has passed, never saved | A second copy could be wrong after a restart |
| 2026-12-31 | The big number on the Pomodoro page is the part that the slider changes | It must show what the finger does |
| 2026-12-31 | After a change of the clock in a break, the message about the break goes away | Its time would be wrong. The running message shows the new one |

## Smooth motion: review and phone check, 2026-12-31

The separate review found no way for a double tap to start or end a lock. It found 5 problems, all fixed:
- In the dark theme a light color could show through while two pages faded.
- A double tap on "Delete routine" could also hit "Delete", because the panel slid up again under the finger.
- A quick tap on a panel that was still sliding could be lost. It now starts 24 dp below its place.
- Turning on less motion in the middle of a motion could leave something half faded.
- A screen reader lost its place each time focus changed to a break.

Checked on the phone with the sound off, on screen recordings:
- Pages change in 0.15 to 0.2 seconds, without a flash of another color in light and dark. The orange mark glides.
- Two quick taps on Stats and Bags open Bags. A double tap on Stats opens it once.
- Cards, Pomodoro, the Custom panel, the start of a lock, focus to break, the end and the way back to Start fade.
- YouTube was covered at once, and again at the end of a break. The blocked page faded away after Close or Home.
- With the phone's animations off, everything changes at once.
- The bars in Stats grow, and end right when Month and Day are tapped quickly. A day switch tapped 3 times ends right.
- A double tap on "Delete routine" deletes nothing.
- Start, Bags, Stats and Custom at 360 dp with 150% text.

Improved on 2027-01-01 after the owner tried it (rules 209 and 210), checked on the phone: Start keeps every place when Pomodoro is switched, also with 150% text on 360 dp. Routines stays still through 7 changes of the days. The message on the Lock page uses the same part, but was not seen there yet.

Rules 211 to 217, checked on the phone on 2027-01-01: a new routine and a changed day were saved without a tap, also when the page was left at once. An overlap was not saved and asked before leaving. With 3 routines the strip slides and one free place follows. The arrows work 8 pixels outside their edge. Start and Routines at 360 dp with 150% text.

Rules 218 to 221, checked on the phone on 2027-01-01: light and dark, 360 dp with 150% text, a fourth place, the switch on a new routine, renaming panel and deleting. Tapping another tab while a ruler still rolls changes only the first routine. Less motion was checked with rule 222.

Rules 222 to 224, checked on the phone on 2027-01-01 with films: every page change to the right and Stats to Start, fast taps, the back button, Settings above Routines, dark, 360 dp with 150% text, less motion, and a Pomodoro lock that was started and ended with "End test lock". Not measured: how long the app takes to open, because that needs a force stop.

Separate review on 2027-01-01, no way found to weaken a lock. Fixed: (1) a new or moved routine could save itself and lock the phone a moment later, while still being made, now rule 226; (2) an edit that became allowed by switching the routine off was not saved, and the back button didn't save or ask; (3) tabs changed places after Settings; (4) long messages could move the Routines page; (5) after a lock the other pages were made at the same time as Start. Seen on the phone: 1 and 2. Checked by tests or reading only: 3, 4 and 5.

Restart in a break on 2027-01-01, with the owner, sound off, 5 minutes of focus and a 10 minute break: restarted at 01:50:30. When the PIN had been entered, the lock service and the "Your phone locks at 02:00" message were back, and YouTube opened. At 02:00:25 the second focus ran with 4:58 left and YouTube was blocked. Ended with "End test lock".

Break that ends with the screen off, same day, sound off, 3 minute break: the screen went off at 02:16:54. At 02:19:49, 15 seconds after the break, it was still off and the message had changed to "Phone locked, Until 02:24". After the owner unlocked the phone, YouTube was blocked with 4:13 left. Ended with "End test lock".

**Decision, 2027-01-01:** the 4 main pages moved from a stack to the JavaScript tabs that come with Expo Router. A stack makes each page new, which left a gap of 0.1 seconds, and fast taps could put pages on top of each other. No package was added.

Not seen on the phone: a real screen reader, and less motion turned on in the middle of a motion.

## Batch 8: review and phone check, 2026-12-31

The separate review found 1 serious problem and 3 small ones. All are fixed:
- If the clock was turned back in a break, the app that was open could stay open in the next focus part. The lock now keeps reading the open app in a break.
- The message about a break could stay when a routine started right after a test lock was ended.
- Messages kept the old time after a change of the clock or time zone.
- The rule about a permission that is off in a break had no test.

Checked on the phone with the sound off, with Pomodoros of 5 and 1, and 5 and 3 minutes:
- Focus: YouTube covered with the time until the break, the timer over the packed Calculator, all times on the Lock page.
- Break: YouTube opened, the timer was gone, the message came in the silent channel, and the break page showed when the phone locks.
- After the break YouTube was covered again 0.1 s after the alarm, with Focus App in the background. The message was gone.
- The second message came 1 minute before the end of a 3 minute break. A 1 minute break had only the first.
- Clock 1 hour back in a break: all times changed with it, the break kept its length, and YouTube was covered 0.1 s after it.
- Updated from 0.7.0 during a lock, and again during a Pomodoro: the end time was kept.
- Ended in the second focus part, it counted 5 minutes: the first part, without the break.
- Start and Lock page at 360 dp with 150% text, Start also in dark.
- A routine due at 23:10 waited through the focus part and the break. It started by itself once the Pomodoro was ended.

Still to do with the owner, because each needs the PIN: a restart in a break, and a break that starts and ends with the screen off.

A parachute in a break was used on 1 January 2027: the Pomodoro ended, counted 5 minutes, and the break messages were gone.

## Batch 7: review and phone check, 2026-12-31

The separate review found nothing that loses sessions in normal use. It found 6 points, 5 are fixed:
- Opening the app while the phone's date was wrong could use up shields. Now they are only used up when a later lock counts.
- Turning the dial on Stats could scroll the page. The same fix is in the slide button.
- Stats could open a time before the first lock, and could still show yesterday the next morning.
- A message on the Routines page depended on a hidden read of the database.
- Not changed: the 7 day switches are about 43 dp wide on a 360 dp phone. `docs/DESIGN.md` lists the exception.

Checked on the phone with the sound off:
- Updated from 0.6.0 during a lock: it went on with the same end time, and YouTube stayed blocked. In a new lock, the packed Calculator opened. The total time and the bag were kept.
- Stats: day, month and year agree. The dial turns, also where the page scrolls, and the page stays still.
- Streak page with a streak of 0.
- Routines: template, ruler, clock window, saving, Undo, overlap, the question about unsaved changes with the bottom bar and the back button, deleting.
- A routine started on the second while the clock window was open. The window closed and YouTube was blocked.
- Stats and Routines at 360 dp with 150% text. Stats, Streak and the top of Routines also in dark.

One more fault found on the phone: the plus button on Routines was too low before the first routine. Fixed.

Not seen on the phone, only tested in code: a streak above 0, shields earned and used, the Done page of a finished lock, more than 3 routines, a real screen reader.

## Batch 6: review and phone check, 2026-12-31

The separate review found no way around the lock and no double saves. It found 5 problems, all fixed:
- A refill of the 1st was lost if a streak parachute was saved at the same moment.
- The Done page didn't mention an earned parachute if a later session was shown.
- With 6 packed apps, the buttons on the Lock page were too narrow on a small phone.
- A force stop right after +15 could save 15 minutes too little.
- The end time on the Lock page didn't follow a changed clock.

Checked on the phone with the sound off:
- Updated from 0.5.0 during a lock: it went on with the same end time. The 4 packed apps were in Bag 1.
- +15: one tap changes nothing. Two taps move the end on the Lock page, the notification and the blocked page.
- Bags: Bag 2 is used by the next lock. Its app opens, and an app from Bag 1 is blocked.
- Slide to exit: a half slide and a tap do nothing. A full slide uses the parachute. With none left, the slider doesn't move.
- Start, Bags and the Lock page at 360 dp with 150% text.
- 6 apps in a bag, and the message for a seventh. All buttons on the Lock page stay 48 dp wide on a 360 dp screen.
- +15 four times: 75 minutes left, then the button is off.
- Restart during a lock with 15 added minutes: after the PIN the lock was running before the app was opened, still until 21:35. +15 still said 1 of 4 used. After the app was opened, YouTube was covered and a packed app opened.

Not seen on the phone, only tested in code: the DONE page and Share (a finished lock makes a sound, so the owner checks it), an earned parachute, a lock from a routine, a real screen reader.

## Batch 5: review and phone check, 2026-12-31

A separate review found no way to lose data and 7 smaller points. All are fixed: the slider could stop between lines or fight a fast finger, minutes at 12 hours, lost minutes after passing 12 hours, a double tap through a closing sheet, weak contrast of lines and ticks, and the missing row count in the data update.

The phone showed one more fault: the slider grew without end and pushed the cards off the page. Fixed.

Checked without sound on the owner's phone, in the test version:
- Updated over the old test version with its data: 65 sessions, the floor, parachute, 4 packed apps and last length stayed.
- Cards, arrows, held arrow, fast drags, Custom up to 12:00 and back. The clock, slider and card always agreed.
- Two half slides started nothing, a full slide started one lock.
- Lock page, blocked Calculator, packed Play Store, "End test lock" and the result.
- Dark and light, 150% text on a 360 dp wide screen.

Not checked: clicks and vibration (the owner does that), a real screen reader (only the names it would read), a lock that finishes by itself, and a restart in this version.

## Batch 1 phone test, tasks 1 to 5
Run over USB on 2026-12-29 with the test version.

| Check | Result |
|---|---|
| 5-minute lock ends by itself | Pass. Saved as completed, 300 s |
| App list | Pass. 41 apps, without Phone, Settings or home |
| Packed YouTube opens, Chrome is covered | Pass. Covered 0.4 to 0.6 s after opening, once 2.1 s |
| Open Phone during a lock | Pass |
| Change the Suitcase during a lock | Pass. Refused |
| Parachute after 18 s | Pass. Unlocked, 18 s saved, none left |
| Second parachute | Pass. Refused, still locked |
| Force stop after 13 s | Pass. Saved as interrupted, 10 s |
| Permission off, then on again | Pass. Warning shown, then gone, and Chrome covered again |
| Permission off for 1 minute | Pass. Ended after 60.5 s, saved as interrupted |
| Swipe the app away | Pass. Still locked |
| Chrome in split screen | Pass. Covered |
| Restart during a lock | Pass. Lock running 3 minutes before the PIN was entered. Chrome covered about 12 s after unlocking, then in 0.8 s. End time still right, home and Phone open |

## Batch 1 phone test, tasks 6 to 8
Run over USB on 2026-12-29 with the test version.

| Check | Result |
|---|---|
| Each of the 4 steps opens its own phone setting | Pass. Usage access opens the page for this app only |
| Coming back from the setting | Pass. Tick shown for Notifications, switched on by hand-like taps |
| Permission turned off while the app is open | Blank page at first, fixed. Allow access shows, Continue is off |
| Choose 4 apps, tap a fifth | Pass. Message shown, not packed |
| Search | Pass |
| Dark theme, phone in light mode | Pass after closing the app. Two problems fixed: lost after a text size change, and a light button bar |
| Text at 150% | Pass on both pages |
| Suitcase during a lock | Pass. Buttons off, packed Chrome opens, YouTube covered |
| Uninstall a packed app | Unit test only. No app of the owner's was uninstalled |

## Batch 1 phone test, tasks 9 to 12
Run over USB on 2026-12-29 with the test version.

| Check | Result |
|---|---|
| Dial by finger and with the step buttons | Pass. Stops at 5 and 180, and the unlock time follows |
| Dial click and vibration | Android's log shows both playing. How they feel is for the owner to judge |
| Sound switched off | Pass. No vibration. No click is checked in code only |
| Lock screen: packed app, Phone, back button | Pass. None of them ends the lock |
| Usage access turned off for a few seconds during a lock | Pass. Countdown stays, warning shown, lock goes on |
| Blocked app page on YouTube and Chrome | Pass. Icon and name shown after 0.6 s, Close goes home |
| Parachute, let go after 1.1 s and 1.3 s | Pass. Still locked |
| Parachute, full hold | The first tap on Done was missed, fixed |
| No parachute left | Pass. Button off, "Next refill: 1 January" |
| Timer ends in a covered app | Pass. Unlocked after 5 minutes, page gone, notification opens the result |
| Dark theme and 150% text | Pass on the dial. 150% also on the Lock screen and blocked app page |
| Screen reader | See tasks 13 to 16 |

## Batch 1 phone test, tasks 13 to 16
Run over USB on 2026-12-29 with the test version, which is a release build. These ran before the review fixes, except where noted.

| Check | Result |
|---|---|
| Theme, and sound off | Pass. Applied at once, and kept after closing the app |
| All pages at 360 dp wide with 150% text, light and dark | Pass after 2 fixes. The parachute sheet was not looked at in this size |
| Screen reader (TalkBack) | Pass. Names, roles and states are right, the dial moves with up and down, and the parachute has a confirm step |
| Update over the previous version during a lock | Pass. The lock came back by itself after 1.4 s. Suitcase, parachutes, theme, sound and length kept |
| Usage access, Display over other apps or Unrestricted battery off | Pass. Allow access shows, and its button opens the right setting |
| Packed app, Phone and phone Settings during a lock | Pass |
| YouTube and Chrome during a lock | Pass. Covered |
| Focus App and YouTube in split screen | Pass. Covered |
| Swipe the app away | Pass. Still locked, Chrome covered |
| Power saving on, set to run on battery | Pass. YouTube covered |
| Timer ends while the app is not open | Pass. Notification shown, result shown once |
| Usage access off for 1 minute | Pass. Warning shown, ended after 60.7 s as interrupted |
| Force stop | Pass. Interrupted, and the parachute is kept |
| Daily version, looked at but not installed | Pass. No internet permission, no test buttons, signed, no key or password inside |
| After the review fixes: dial by finger and buttons, blocked app page, Close, packed app, Phone, parachute sheet | Pass. A slow drag of 10 ticks moves exactly 10 steps |
| Final version: restart during a lock with YouTube open, owner enters the PIN | Pass. Android never reported YouTube as closed, which is the case the review found. Home, Settings, Phone and Focus App stayed open, YouTube was covered after 1.9 s and Chrome after 0.9 s, and the end time was still right. The first seconds after the PIN were not measured |

Not repeated on the final version: screen off for a long time, and a changed clock. They passed on earlier builds. The review fixes that touch them have unit tests only.

## Batch 2 phone test, tasks 1 to 4
Run over USB on 2026-12-29 with the test version. Pages with many or no floors used a temporary build with made-up data.

| Check | Result |
|---|---|
| Bottom bar between Focus and Tower | Pass. Back on the Tower goes to the dial, and a double tap opens it once |
| Tower with the real test sessions | Pass. 1 floor, 32 min, 1 day, 3 of 22 sessions |
| 400 floors | Pass. Opens without delay. Floor 1 can be reached by scrolling |
| Very large numbers | 1234.5 h was cut off at first, fixed |
| No floors | Pass. Message and "Start focusing", which goes to the dial |
| Opening the Tower during a lock, through a direct link | Pass. The Lock screen stays |

## Batch 3, task 1: starting on time
Measured on the owner's phone on 2026-12-29 with temporary code, `setExactAndAllowWhileIdle`, and Unrestricted battery on.

| Check | Result |
|---|---|
| Exact alarms without a new permission | Allowed |
| Screen on | 12 ms late |
| Forced deep sleep, screen off: after 1 min, 1 min later, and 5 min later | 21, 23 and 59 ms late. No 15-minute delay |
| The last of those starts a lock | Pass. The lock started and was still running 20 s later |
| App closed | Not measured then. Pass in task 11, below |
| Battery saver, a night of real sleep | Not measured. The phone was plugged in and the sleep was forced |

### Pages, task 10
Run over USB on 2026-12-29 with the test version.

| Check | Result |
|---|---|
| Routines, edit page, delete question and Lock screen at 360 dp with 150% text | Pass. Nothing is cut off, also with a name of 40 characters |
| Dark theme in the same size | Pass on Routines, the edit page and the clock window. The Lock screen is always dark |
| Problems: no day, overlap when switching on | Pass. "Choose at least one day" with Save off, "Overlaps Study Sprint" on the card |
| Clock window | Was green and didn't say which time it sets. Fixed. The new black and white look was only seen in light |
| Typing a name | The keyboard covered the field in large text, and came back after choosing a time. Both fixed |
| Texts for a screen reader | Pass. Read from Android's list, because TalkBack itself speaks out loud. Days are checkboxes, switches are switches. The Lock screen's time could not be read this way and has a unit test |
| A routine starts while the app is open (65, 75) | Pass. Set for 18:40:00, locked and Lock screen visible at 18:40:00.2 |

### Phone checklist, task 11
Run over USB on 2026-12-29 with the test version, silent checks only.

| Rule | Check | Result |
|---|---|---|
| 65 | App closed (no process), phone on the home screen, start at 18:50 | Pass. Locked by 18:50:00.4, Chrome covered 0.6 s after opening |
| 74 | One routine deleted and one switched off, both for the same time | Pass. Neither started |
| 70 | The app is updated and opened again during the same time, after the lock was ended | Pass. No second start. The parachute itself was not tried |
| 76 | Routines pages opened through a direct link during a lock | Pass. The Lock screen stays |
| 65 | Battery saver on, screen off, app closed, USB power switched off in software | Pass. Locked by 19:05:00.4 |
| 73 | Time zone moved one hour east and back | Pass. The next alarm moved from 20:25 to 19:25 and back, so it follows the local time |
| 68, 73 | Clock moved from 18:58 to 19:35, routine from 19:20 to 23:30 | Pass. Locked 0.6 s later, until 23:30 |
| 68, 73 | Phone restarted 20 s before the start at 19:20 | Pass. Screen back at 19:20:22, locked at 19:20:32, before the PIN at 19:22:59, until 23:30. Chrome, opened a few seconds after the PIN, was covered only after 4.6 s, while the phone was still busy starting. Not measured again |
| 65, 67 | After the review's fixes: app closed, start at 19:40 with 4 apps packed | Pass. Locked by 19:40:00.3. The packed Play Store stayed open, Chrome was covered 1.8 s after opening (0.6 s before, measured once each) |
| 64, 80 | Empty text, third tab, and back from Routines | Pass, seen in task 10. Back leads to the dial |
| 81 | Update from Batch 2 during a lock | Pass. The lock came back after 0.8 s, Chrome covered. Floors, total, streak, sessions and routines kept |

**Skipped by the owner** on 2026-12-29, after reporting "sound is ok" in general. The code is written, but nobody has seen these work on a phone:

| Rule | Check |
|---|---|
| 66, 72 | The notice 5 minutes before, and the message about a missing permission |
| 69, 77 | A routine that waits for a dial session, and one that runs to its end with the app closed |
| 79 | Stopping a ringing alarm during a lock, on this version. The Clock app itself opened during a lock |
| 83 | The message when Android refuses a start |
| 65 to 68 | One overnight routine. The rules for midnight have unit tests |
| 70 | Parachute during a routine. It would use the test version's only one until 1 January |

### Batch 3 review, task 12
A separate reviewer read all changes since Batch 2 on 2026-12-29. No way was found for a routine to start twice, or while it is off or deleted. Fixed afterwards, with unit tests for the clock rules only. The others need Android. Of those, only the double tap was tried on the phone:

| Finding | Fix |
|---|---|
| With Unrestricted battery off, Android can refuse a start, and nothing said so | A message, new rule 83 |
| A double tap on "+ New" or a card could open the edit page twice, with an old copy below | Each page opens only once. Tried on both: one page. The second tap can select the Name field, so the keyboard opens |
| Clock moved back a little: a routine saved in the middle of its time could start at once (71) | Only a clock that was more than a day ahead gets the exception |
| Clock moved 8 days forward and back: a turn could start again (70) | Turns are remembered for 60 days |
| The 5-minute notice could stay too long, or go away when another routine was changed (66) | Each routine has its own message, which goes away by itself |
| "Your phone is open again" could show while a routine had just started (69) | The service looks for a new lock first |
| The app closing while a refused start was undone could leave a lock without a session (75, 77) | One write instead of two |
| A refused restart of a lock could stop the next routine's alarm from being set (73) | The error is caught |

The 4.6 s for the first blocked app after a restart has no new cause. It is the known slow first check while the phone is still busy.

## Batch 2 phone test, tasks 5 to 9
Run over USB on 2026-12-29 with the test version, which is a release build. Rows marked * used a temporary build with made-up data.

| Check | Result |
|---|---|
| 5-minute lock ends by itself | Pass. Notification, then the result with "Today's floor is already built" and the streak. Total and chart went from 32 to 37 min |
| Result after an interrupted session | Pass. No floor and no streak |
| "See my Tower" and Done | Pass. The Tower opens, and back leads to the dial |
| New floor drops into place * | Pass. About 0.4 s |
| Same, with the phone's animations off * | Pass. No movement |
| 360 dp wide, 150% text, light and dark * | Pass on the dial, Tower and result. "Sessions" broke into two lines, fixed |
| Screen reader (TalkBack) * | Pass. Each floor, number and day is read as text, and the bar's parts are tabs |
| Update from Batch 1 during a lock | Pass. The lock came back by itself after 0.6 s, Chrome and YouTube covered. Sessions, floor, parachute and settings kept |
| Opening the Tower during that lock, through a direct link | Pass. The Lock screen stays |
| Permission turned off while the Tower is open | Pass. Allow access shows |
| After the review: double tap on Done, "See my Tower" and the Suitcase's Done | Pass. No lock starts, and the right page stays |
| After the review: a permission off for a moment, or still off, during a lock | Pass. The dial or Allow access shows, and "See my Tower" only when it can open |
| After the review: Tower opened by a link while the app was closed | Pass. Back leads to the dial |
| Minutes above the bars, up to 1440, also at 360 dp with 150% text and in dark * | Pass. Nothing is cut off |

Unit tests only: the first floor of a new day on the result page, "That day's floor", the parachute result, and the Tower after midnight. They need a new day, or the only parachute.

## Batch 0 phone test
Install the test version, turn on the 4 permissions, then:

| # | Do this | Should happen | Result, 2026-12-29 |
|---|---|---|---|
| 1 | Lock for 2 minutes, open a video app | Covered within about a second | Pass. 0.1 to 0.8 s |
| 2 | Tap Close | Home screen shows | Pass |
| 3 | Open Phone and phone Settings | Both open normally | Pass. The Phone keypad was opened, no call was made |
| 4 | Wait for the timer | Cover is gone and apps open | Pass. Ended after 120.5 s |
| 5 | Lock for 30 minutes, swipe the app away from recent apps | Apps still blocked | Pass, in a 2-minute lock |
| 6 | Turn the screen off for 10 minutes, then open an app | Still blocked | Pass. Covered in 0.4 s after 13 minutes, 10 of them in forced deep sleep. Power saving was off |
| 7 | Restart the phone during a lock | Blocking comes back by itself | Pass. Back 53 s after unlocking, and the time left was right |
| 8 | Move the clock 1 hour forward | Lock does not end | Pass. Clock moved 1, then 2 hours forward. The lock kept running and YouTube was covered |
| 9 | Turn on battery saver | Still blocked | Pass. YouTube covered 1 s after opening, phone charging. Not tested while running on battery |
| 10 | Open a blocked app in split screen or a pop-up window | Covered | Failed at first, fixed. Passes with Focus App, Settings and pop-up windows, in both orders |

Checks 6 and 7 were run over USB on 2026-12-29, with the owner entering the PIN. Check 8 was done by the owner before the split screen fix.

## Open questions
None.
