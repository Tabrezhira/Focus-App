# Batch 5: design

Pages: "Start" in `design/v2-pages.html`, without the tomato button.

## Data
Migration step 3 rebuilds `focus_sessions`, because SQLite can't change a limit in place: 1 to 720 minutes, and up to 6 apps for Batch 6. New table, copy all rows, compare the count, drop the old one, rename. All in one transaction. Links from other tables are checked afterwards.

## Code
| Part | What |
|---|---|
| `ui-theme/theme.json` | New colors for dark and light, larger corners |
| `src/components/pixel-text.tsx` | Numbers and a few letters made of squares, drawn with `react-native-svg` |
| `src/components/top-bar.tsx`, `bottom-bar.tsx` | Streak, name, parachutes, Settings, and the 4 tabs |
| `src/components/slide-button.tsx` | Slide to start. Used again for exit in Batch 6 |
| `src/features/focus/` | Preset cards, slider, custom length sheet. The old dial is removed |
| `src/lib/rules/length.ts` | Limits, presets, steps and texts. Replaces `dial.ts` |
| `OverlayStyle.kt` | The same new colors for what is drawn over other apps |

- The slider is Android's own scrolling with one line per minute, like the dial now. Clicks and vibration follow the same setting.
- The lock module already accepts up to 24 hours, so blocking itself doesn't change.
- Movements are off when the phone asks for less animation.

## Not touched
How a lock blocks, ends or survives a restart. Suitcase, Tower and Routines keep their rules.
