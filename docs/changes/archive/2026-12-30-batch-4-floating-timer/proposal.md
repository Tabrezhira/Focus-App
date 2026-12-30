# Batch 4: Floating timer

Status: Approved by the owner on 2026-12-30, before building and again after the phone checks

## Why
During a lock, the time left shows only on the Lock screen. In a packed app you can't see how long is left without leaving it.

## What you will be able to do
- See a small countdown on top of your packed apps and the home screen during a lock. It runs backwards every second: 24:59, 24:58, 24:57.
- Drag it to another place. It stays there next time.
- Tap it to open the Lock screen.
- See the same countdown on the page that covers a blocked app.
- Switch the floating timer off in Settings, when no lock is running.

## Choices I made
1. **It is on from the start.** One switch in Settings turns it off.
2. **It can't be closed during a lock,** only moved.
3. **It hides in three places:** Focus App, which already shows the time, phone calls, where it could cover a button, and phone Settings, where Android can refuse taps while something floats on top.
4. **It has no parachute and no buttons,** so a wrong tap can't end a lock.
5. **It also shows in locks that a routine started.**

## Not in this batch
Changing its size or color, a progress ring, a timer without a lock, a home screen widget.

## Good to know
- No new permission. It uses "Display over other apps", which is already on.
- Some apps, such as banking apps, hide floating windows or refuse taps under them. The timer may be missing there, or you may need to move it.
- It shows in screenshots and screen recordings.
- It becomes version 0.4.0 and installs over 0.3.0. Your data stays.
