# Focus App: design

Status: Draft 2 · 2026-12-29

## Sources
- `ui-ref/focus-app-mockup.html`: the owner's mockup. Follow its look, not its name ("blockit") or its demo buttons.
- `ui-theme/`: colors, fonts, text logo and app icon.
- `design/`: flow, database, screen map and wireframes. The wireframes decide layout.

## Pages

| Page | Route | Batch | Wireframe |
|---|---|---|---|
| Allow access | `/`, and `/allow-access` from Settings | 1 | `customer-allow-access` |
| Start | `/` | 5 | `design/v2-pages.html` |
| Start, Pomodoro | `/` | 8 | `design/v2-pages.html` |
| Lock screen, focus and break | `/` | 8 | `design/v2-pages.html` |
| Bags | `/bags` | 6 | `v2-pages.html` |
| Lock screen | `/` | 1 | `customer-lock-screen` |
| Blocked app | shown over the blocked app | 1 | `customer-blocked-app` |
| Session complete | `/` | 1 | `customer-session-complete` |
| Settings | `/settings` | 1 | `customer-settings` |
| Stats | `/stats` | 7 | `design/v2-pages.html` |
| Streak | `/streak` | 7 | `design/v2-pages.html` |
| Routines | `/routines` | 7 | `design/v2-pages.html` |

There are no admin pages, web pages or `/dev` page. Progress is in `PROGRESS.md`.

## Navigation
- Bottom bar with Start, Bags, Routines and Stats. The top bar has the streak, the parachutes and Settings.
- During a lock, the Lock screen replaces everything in the app.

## Look
- **Fonts:** Space Grotesk for text, JetBrains Mono for numbers and small labels. Both are packed inside the app.
- **Colors:** warm cream or dark brown with one orange accent. Pages during and after a lock are black. Values are in `ui-theme/theme.json`.
- **Numbers:** big numbers are made of squares, 3 wide and 5 high (`src/lib/rules/pixels.ts`).
- **Feel:** a physical instrument. The slider has lines, a click sound and a light vibration. Sound can be turned off.

### Changes from the mockup, for readability
- Text on orange is near-black, not white.
- Muted text on the light theme is a little darker (`#666661`).
- The smallest text is 12, not 9 to 11.

## Rules
- Touch targets are at least 48 × 48 dp. The ruler's arrows look 36 dp high, and the space next to them counts too. Exception: the 7 day switches on Routines are about 43 dp wide on a 360 dp phone, because all 7 are in one row. They are much higher than 48.
- Every page has loading, empty and error states where they can happen.
- Everything works at 360 dp wide and with larger system text.
- Never use color alone to show a state.
- The slider also works with arrows, and the slide to start is a normal button for a screen reader.
- Changes move or fade in 120 to 250 milliseconds, and the switch to Pomodoro in 380 (`src/lib/rules/motion.ts`). Nothing waits for them, and the big numbers don't move. The page that blocks an app appears at once.
- Text that changes keeps the space of its longest version (`steady-text.tsx`), so nothing around it moves.
- If the phone asks for less animation, everything changes at once.
- English only.

## Components
Button, icon button, card, bottom sheet, switch, ruler with arrows, length card, slide button, square numbers, app row, permission step, slide to exit, square of lights, bar chart, round dial, day switches, time ruler, empty state, message bar.
