# Batch 6: bags, Lock page, earned parachutes and Done page

Status: Approved by the owner on 2026-12-31 · building · part of `docs/changes/v2-new-look/`

## Why
The second step to version 2: more apps for different kinds of work, and the new pages during and after a lock.

## What you will be able to do
- Pack **3 bags with 6 apps each,** for example one for work and one for study, and choose the bag before a lock.
- See the new **Lock page:** big clock, seconds, end time, parachutes, packed apps and Phone.
- Tap **+15 min** to make a lock longer, 4 times at most.
- **Slide to exit** with a parachute, in place of holding a button.
- **Earn a parachute** for every 7 days in a row, and hold up to 3.
- See the new **Done page:** minutes of this session and of today, your streak, this week, and Share.

## What is not finished after this batch
- The sound card and the dim screen are not on the Lock page yet. They come in Batch 9.
- Shields and the Streak page come in Batch 7. Until then the streak opens the Tower.

## Choices I made
1. **The bag you open is the bag you use.** The Start page shows it, for example "Bag 1, 4 apps". No extra button.
2. **+15 min asks nothing first,** but it can't be undone. The first tap shows "Tap again for 15 more minutes", the second adds them. So a wrong tap does nothing.
3. **Slide to exit goes from right to left,** the opposite of the start, so the two can't be mixed up.
4. **Share sends one line of text** through Android's own share window, for example "45 minutes focused. 3 days in a row." You choose the app and send it yourself. Focus App itself still has no internet.
5. **"See my Tower" goes away.** Tap the streak on the Done page to open it.

## Risks
- +15 min changes the running lock itself. It gets the most tests, and a restart check on the phone, for which you enter your PIN.
- It becomes version 0.6.0. Going back to 0.5.0 afterwards is not possible without losing data.
