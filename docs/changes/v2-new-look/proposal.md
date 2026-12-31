# Version 2: new look, bags, Pomodoro and stats

Status: Approved by the owner on 2026-12-31, with the pages in `design/v2-pages.html`

## Why
The owner wants the features and the style of the reference pictures from 2026-12-31. The pictures are kept outside this repository, because it is public and they show another company's app. Focus App keeps its own name, logo, orange and fonts.

## What you will be able to do
- **Start:** tap 15 min, 45 min, 3 hours or Custom up to 12 hours, or use the slider. Then slide to start.
- **Pomodoro:** 25 min focus and 5 min break, 2, 4, 6 or 8 times. The phone opens in breaks and locks again by itself.
- **Bags:** 3 bags with 6 apps each. Choose one before each lock.
- **Lock page:** big clock, seconds, end time, +15 min, sounds, packed apps, Phone, and slide to exit with a parachute.
- **Dim screen:** a black screen with only a dim clock during a lock.
- **Done page:** minutes of this session and of today, streak, the week, and Share.
- **Stats:** charts for a day, a month or a year, with a dial to move through them.
- **Streak page:** days in a row, shields, best day, total, average and longest streak.
- **Routines:** tabs, day switches, and rulers for start and end.
- Dark and light, both in the new style.

## Batches
| Batch | What | Size |
|---|---|---|
| 5 | New look on all pages, the 4-tab bar, and the new Start page | Large |
| 6 | Bags, new Lock page, +15 min, earned parachutes, Done page | Large |
| 7 | Stats, Streak page and the new Routines page | Large |
| 8 | Pomodoro | Medium |
| 9 | Dim screen and sounds | Medium |
| Later | Play Store and payments, as their own version with their own approval | Not planned yet |

Each batch gets its own short change folder, tests, phone checks and approval, and is then installed over the daily version.

## Answers from the owner, 2026-12-31
No payments in this version, everything is unlocked. Dark and light. The phone opens in Pomodoro breaks. 6 apps per bag. The symbol next to the packed apps is only a light, not a button. Floating timer, templates, the 5-minute notice and more than 3 routines stay.

## Choices I made
1. **Parachutes are earned.** Every 7 days of streak give 1, and you can hold 3. The monthly one stays if you have none.
2. **Shields** save the streak. Every 7 days of streak also give 1, and you can hold 3. A missed day uses one by itself.
3. **Locks can be 1 minute long, but only a finished one of 5 minutes or more counts for the streak.** Otherwise a parachute could be earned with 1 minute a day.
4. **+15 min can be used 4 times in a lock.** It can't be taken back. Not in Pomodoro or routines.
5. **Slide to exit replaces holding the button.** With no parachutes it doesn't move.
6. **The Tower page becomes the Streak page.** Its blocks are the current streak, 7 in a row. Old days are never deleted and show in Stats.
7. **The picture at the top right becomes the Settings button,** because the app has no account.
8. **Four sounds:** rain, waves, wind and soft noise. I make them myself, so there is no licence to worry about.
9. **Dim screen starts after 30 seconds** without a touch on the Lock page. It keeps the screen on, so it uses more battery. One switch in Settings turns it off.

## Not in this version
Payments, Play Store, accounts, other people using the app, cloud, blocking websites.

## Risks
- The lock itself changes in batches 6 and 8 (+15, breaks). Those need the most phone checks, a restart in a break included.
- The session table is rebuilt once. It is tested on a copy of 0.4.0 data first, and an update can't be undone without losing newer data.
