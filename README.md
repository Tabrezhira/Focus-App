<div align="center">

<img src="assets/images/icon.png" width="96" alt="Focus App icon">

# Focus App

**Set a time, start the lock, and your distracting apps stay closed until the time is up.**<br>
There is no cancel button.

![Android 10 or newer](https://img.shields.io/badge/Android-10_or_newer-FF4D00)
![Works offline](https://img.shields.io/badge/internet-never_used-121212)
![No account](https://img.shields.io/badge/account-none-121212)
![Personal project](https://img.shields.io/badge/status-in_testing-FF4D00)

[**Download**](https://github.com/Tabrezhira/Focus-App/releases) · [Tour](#take-the-tour) · [How it works](#how-it-works) · [Install](#install-it) · [Questions](#questions) · [For developers](#for-developers)

<img src="docs/images/tour.gif" width="280" alt="The four main pages, Start, Bags, Routines and Stats, sliding into each other while the drawing at the top builds up from squares">

</div>

## Why

Many app blockers have a "just 5 more minutes" button. Focus App doesn't. Once a lock starts, you can use up to 6 apps you chose before, plus Phone, Clock and phone Settings. Everything else is covered until the timer ends. The only way out is a parachute, and you have to earn those.

It's a personal project, made for one Android phone. It has no account, no server, no ads and no internet access.

## Take the tour

<table>
  <tr>
    <td align="center" valign="top" width="33%"><b>1. Choose a time</b><br><br><img src="docs/images/start.png" width="230" alt="The Start page set to 45 minutes, with cards for 15 minutes, 45 minutes, 3 hours and Custom"><br>1 minute to 12 hours, then slide to start</td>
    <td align="center" valign="top" width="33%"><b>2. The phone locks</b><br><br><img src="docs/images/lock.png" width="230" alt="The Lock page with 4 minutes and 55 seconds left, the packed apps and Phone"><br>The countdown, your packed apps and Phone</td>
    <td align="center" valign="top" width="33%"><b>3. Other apps are covered</b><br><br><img src="docs/images/blocked.png" width="230" alt="A page that says YouTube is locked, with the time left"><br>Usually within about a second</td>
  </tr>
</table>

<table>
  <tr>
    <td align="center" valign="top" width="33%"><b>4. Or use Pomodoro</b><br><br><img src="docs/images/pomodoro.png" width="230" alt="Pomodoro with 5 minutes of focus, 3 minutes of break and 2 cycles"><br>Focus, break, focus, in 2 to 8 cycles</td>
    <td align="center" valign="top" width="33%"><b>5. Breaks are real</b><br><br><img src="docs/images/break.png" width="230" alt="The break page: your phone is open, it locks again by itself at 02:00"><br>The phone is open, then locks again by itself</td>
    <td align="center" valign="top" width="33%"><b>6. Pack your bags</b><br><br><img src="docs/images/bags.png" width="230" alt="Three bags, with 6 apps in Bag 1"><br>3 bags with up to 6 apps each</td>
  </tr>
</table>

<table>
  <tr>
    <td align="center" valign="top" width="33%"><b>7. Plan routines</b><br><br><img src="docs/images/routines.png" width="230" alt="A routine from 09:00 to 11:00, Monday to Friday"><br>The phone locks by itself on a schedule</td>
    <td align="center" valign="top" width="33%"><b>8. See your time</b><br><br><img src="docs/images/stats.png" width="230" alt="A chart of today with the hour chosen on a dial"><br>By day, month and year</td>
    <td align="center" valign="top" width="33%"><b>9. Make it yours</b><br><br><img src="docs/images/settings.png" width="230" alt="Settings with parachutes, permissions, theme, sound and floating timer"><br>Light, dark or the same as your phone</td>
  </tr>
</table>

<sub>The pictures come from the test version. Its "End test lock" button is not in the normal version.</sub>

## What's inside

Tap a part to open it.

<details>
<summary><b>🔒 The lock:</b> what it survives</summary>
<br>

- Set 1 minute to 12 hours. 15 minutes, 45 minutes and 3 hours are one tap away.
- Need longer? **+15 min** adds time to a running lock, up to 4 times. It can never be made shorter.

| You try to… | What happens |
|---|---|
| Close the app | The lock goes on |
| Restart the phone | The lock comes back by itself |
| Change the clock | The lock doesn't end early |
| Use split screen or a pop-up window | It's covered if either app is blocked |
| Switch the phone off for a while | That time counts, like normal time |
| Turn off a permission the lock needs | You get 1 minute to turn it back on. After that the session ends as "interrupted" |

</details>

<details>
<summary><b>🍅 Pomodoro:</b> focus and breaks, one after the other</summary>
<br>

- Choose 5 to 60 minutes of focus, 1 to 30 minutes of break, and 2, 4, 6 or 8 cycles.
- In a break every app opens. When it ends, the phone locks again by itself, also with the screen off or after a restart.
- A message tells you when a break starts, and another comes 1 minute before it ends.
- Only the focus time counts in your stats, and a finished Pomodoro counts for your streak.

</details>

<details>
<summary><b>🧳 Bags:</b> the apps you may still use</summary>
<br>

- There are 3 bags, for example for work, study and evenings. Each holds up to 6 apps.
- The bag you open last is used for the next lock. You can't change it during a lock.
- Phone, Clock, emergency calls, the home screen, the keyboard and phone Settings always work, and don't use a place.

</details>

<details>
<summary><b>🪂 Parachutes:</b> the emergency exit</summary>
<br>

- Slide the parachute all the way to end a lock early. Letting go sooner uses nothing.
- Every 7th day in a row earns you 1, and you can hold 3.
- If you have none left, you get 1 on the 1st of the month.
- The time you focused still counts, but that lock doesn't count for your streak.

</details>

<details>
<summary><b>🔥 Streak and shields:</b> your days in a row</summary>
<br>

- A finished lock of 5 minutes or more makes a streak day.
- Every 7th day in a row also earns 1 shield, and you can hold 3.
- If you miss a day, a shield is used by itself and your streak goes on.
- The Streak page shows your best day, your total time, your average and your longest streak.

</details>

<details>
<summary><b>📊 Stats:</b> where your time went</summary>
<br>

- See your focus time by hour, day or month. Turn the dial to choose a bar.
- Go back to any day since your first lock.

</details>

<details>
<summary><b>📅 Routines:</b> locks that start by themselves</summary>
<br>

- Choose days, and a start and end time, or begin with a template: Study Sprint, Deep Work Morning or Digital Sunset.
- Changes save themselves. A routine that would lock the phone within 5 minutes waits until you leave the page, so you are never locked while still choosing.
- The phone tells you 5 minutes before a routine starts.
- Routines can run overnight, for example 22:30 to 07:00.
- You can switch one off at any time, except during a lock.

Not every situation was tried on a phone yet. The list is in [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

</details>

<details>
<summary><b>⏱️ The floating timer:</b> the time left, on top of your apps</summary>
<br>

- During a lock, a small countdown floats on top of your packed apps, the home screen and Clock.
- Drag it where you like. It stays there next time.
- Tap it to open the Lock page. It has no way to end the lock.
- It hides in Pomodoro breaks, during calls and in phone Settings, so it's never in the way of a button there.
- You can switch it off in Settings.

Some apps, such as banking apps, may hide it or ignore taps below it.

</details>

## How it works

```mermaid
flowchart LR
  A[Pack a bag] --> B[Choose a time]
  B --> C[Slide to start]
  C --> D{{Phone locked}}
  D -->|Open a packed app or Phone| E[It opens]
  D -->|Open anything else| F[It's covered]
  E --> D
  F --> D
  D -->|Pomodoro break| J[Phone open]
  J -->|Break ends| D
  D -->|Timer ends| G[Done: a day for your streak]
  D -->|Slide to exit| I[Parachute: ends early]
```

While a lock runs, the app checks twice a second which app is open. If it isn't allowed, a full-screen page covers it. The lock itself is saved on the phone, which is how it can continue after a restart.

### Why it asks for 4 permissions

| Permission | What it's for |
|---|---|
| Usage access | To see which app is open |
| Display over other apps | To cover a blocked app, and to show the floating timer |
| Notifications | To show that a lock is running or has ended, and when a break starts |
| Unrestricted battery | So Android doesn't stop the lock, and routines start on time |

### Your data

Everything stays on your phone. The normal version doesn't have Android's internet permission, so it can't send anything. If you uninstall the app, your history is gone too.

## Install it

> [!IMPORTANT]
> The newest file on the Releases page is **0.4.0, which still has the old look**. It has locks, 4 packed apps, routines and the floating timer. Pomodoro, the 3 bags, shields, the new stats and the new look are in the code here (0.8.0) and not in a download yet. You can [build it yourself](#for-developers).

You need a 64-bit ARM phone with Android 10 or newer.

1. Open [Releases](https://github.com/Tabrezhira/Focus-App/releases) on your phone and download `focus-app-0.4.0.apk`.
2. Open the file. Android warns you because it isn't from the Play Store, and asks if you want to allow it.
3. Open Focus App and turn on the 4 permissions it shows you.
4. Pack your apps, and try a **5-minute lock first**.

> [!WARNING]
> The lock is meant to be hard to leave. Pack the apps you might really need before you start.

> [!NOTE]
> 0.4.0 is an early version, tried on one phone only: a Samsung Galaxy A17 with Android 17. The locks were tested there with a separate test version made from the same code. This exact file was installed and opened there.

## Questions

<details>
<summary><b>Can I still call for help during a lock?</b></summary>
<br>

Yes. Phone and emergency calls always work.

</details>

<details>
<summary><b>Can the lock be broken?</b></summary>
<br>

Yes, by someone who really wants to. In phone Settings you can turn off a permission, force stop the app or uninstall it. The session then doesn't count as finished.

</details>

<details>
<summary><b>What doesn't work perfectly yet?</b></summary>
<br>

- A blocked app can show for a second or two before it's covered.
- Right after a restart, apps can be used for about 12 seconds after you enter your PIN.
- A few parts of Routines have only been checked by automatic tests, for example a full night.

The full list is in [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

</details>

<details>
<summary><b>Is there an iPhone version?</b></summary>
<br>

No, and none is planned.

</details>

## What's done and what's next

- [x] **Lock:** choose a time, parachutes and Settings
- [x] **Routines:** locks that start by themselves
- [x] **Floating timer:** the time left on top of your apps
- [x] **New look:** dark and light, big square numbers, locks up to 12 hours
- [x] **Bags:** 3 bags with 6 apps each, +15 min and earned parachutes
- [x] **Stats and streak:** day, month and year, and shields
- [ ] **Pomodoro and smooth motion:** built and tested, being tried out now
- [ ] **Dim screen and focus sounds:** next

## For developers

<details>
<summary><b>Build it yourself</b></summary>
<br>

You need pnpm, Android's build tools and Java 17.

```bash
pnpm install
pnpm test          # the app's rules
pnpm test:kotlin   # the lock's rules
pnpm build         # makes dist/focus-app-test.apk
```

`pnpm test:kotlin` needs the `android` folder, which `pnpm build` creates.

The test version installs next to the normal one and has an "End test lock" button. `pnpm build:daily` makes the normal version and needs its own signing key, which is not in this repository.

</details>

<details>
<summary><b>What it's made with</b></summary>
<br>

| Part | Made with |
|---|---|
| Pages | Expo 58, React Native, TypeScript |
| The lock | An Android service in Kotlin, in [`modules/focus-lock`](modules/focus-lock) |
| Data | SQLite on the phone |
| Tests | Vitest and Kotlin unit tests, plus checks on a real phone |

```mermaid
flowchart TB
  subgraph Phone
    UI[Pages<br>React Native] --> Rules[Rules and data access<br>TypeScript]
    Rules --> DB[(SQLite)]
    Rules --> Lock[Lock service<br>Kotlin]
    Lock --> Cover[Cover over blocked apps]
    Lock --> Timer[Floating timer]
  end
```

</details>

<details>
<summary><b>Find your way around</b></summary>
<br>

| Where | What |
|---|---|
| [`docs/PROJECT.md`](docs/PROJECT.md) | What is being built, and what is not |
| [`docs/specs/`](docs/specs) | Every rule, with an example |
| [`docs/TECHNICAL.md`](docs/TECHNICAL.md) | How it's built |
| [`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md) | Decisions, known issues and test results |
| [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) | Installing it over USB |
| [`design/`](design) | Flows, database and wireframes |
| [`PROGRESS.md`](PROGRESS.md) | What is being worked on |
| [`AGENTS.md`](AGENTS.md) | Rules for AI agents |

</details>
