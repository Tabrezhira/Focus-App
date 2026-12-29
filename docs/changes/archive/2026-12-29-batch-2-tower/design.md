# Batch 2: design

Layouts are in `design/wireframes/`: `customer-tower` and `customer-session-complete`. Colors are in `ui-theme/theme.json`.

## Data
No new tables and no migration. The Tower only reads:

| Shown | From |
|---|---|
| Floors, streak, today done | `tower_floors.floor_date` |
| Total, sessions | `focus_sessions`, all that are not active |
| Chart, average | `focus_sessions.local_date` and `focused_seconds` |
| Floor on the result | the `tower_floors` row with this `session_id` |

Nothing extra is saved, so the numbers can't disagree with the history.

## Code
| Part | What |
|---|---|
| `src/lib/rules/tower.ts` | Streak, totals, last 7 days, average and texts. No phone code, so every rule is unit tested |
| `src/lib/api/tower.ts` | `getTower().read()` for the page and `getTower().after(sessionId)` for the result. Saves waiting endings first, then reads |
| `src/features/tower/` | The page, tower, number cards and chart |
| `src/components/bottom-bar.tsx` | Focus and Tower. Routines is added in Batch 3 |

Days are compared as calendar dates, not as 24-hour steps, so a clock change in spring or autumn can't break a streak.

## Pages
| Page | Main parts |
|---|---|
| `/tower` | Floors in a card that scrolls, 3 number cards, 7-day chart, bottom bar |
| `/`, Session complete | Adds the floor and streak card, and "See my Tower" |
| `/`, Focus dial | Adds the bottom bar |

- The start page `/` keeps deciding between Lock screen, result, Allow access and dial. `/tower` closes by itself when a lock starts, like Settings does now.
- "See my Tower" opens the Tower only after the result has closed, because a jump can get lost while pages change. This is checked on the phone.

## The tower
- The newest floors show first, narrow at the top and wider below, as in the mockup. The newest is orange.
- Each floor has its number and date, so color is not the only sign.
- Floors are drawn 30 at a time while scrolling, so a long history opens fast.

## New libraries
None. The bars are plain boxes, and the movement uses React Native's own animation.

## Lock module
No changes to the Kotlin code. The lock itself is not touched.

## MCP tools
None. The owner removed the MCP server.
