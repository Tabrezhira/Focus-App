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
| Focus dial | `/` | 1 | `customer-focus-dial` |
| Suitcase | `/suitcase` | 1 | `customer-suitcase` |
| Lock screen | `/` | 1 | `customer-lock-screen` |
| Blocked app | shown over the blocked app | 1 | `customer-blocked-app` |
| Session complete | `/` | 1 | `customer-session-complete` |
| Settings | `/settings` | 1 | `customer-settings` |
| Tower | `/tower` | 2 | `customer-tower` |
| Routines | `/routines` | 3 | `customer-routines` |
| Edit routine | `/routines/[id]`, `/routines/new` | 3 | `customer-edit-routine` |

There are no admin pages, web pages or `/dev` page. Progress is in `PROGRESS.md`.

## Navigation
- Bottom bar with Focus, Tower and Routines. A tab appears only when its batch is done. Settings opens from the gear at the top.
- During a lock, the Lock screen replaces everything in the app.

## Look
- **Fonts:** Space Grotesk for text, JetBrains Mono for numbers and small labels. Both are packed inside the app.
- **Colors:** off-white, near-black and one orange accent, in light and dark. Values are in `ui-theme/theme.json`.
- **Feel:** a physical instrument. The dial has ticks, a click sound and a light vibration. Sound can be turned off.

### Changes from the mockup, for readability
- Text on orange is near-black, not white.
- Muted text on the light theme is a little darker (`#666661`).
- The smallest text is 12, not 9 to 11.

## Rules
- Touch targets are at least 48 × 48 dp.
- Every page has loading, empty and error states where they can happen.
- Everything works at 360 dp wide and with larger system text.
- Never use color alone to show a state.
- The dial also works with the step buttons.
- Respect the phone's setting for less animation.
- English only.

## Components
Button, icon button, card, bottom sheet, switch, stepper, dial, app row, permission step, hold-to-confirm button, countdown ring, tower, bar chart, day picker, time field, empty state, message bar.
