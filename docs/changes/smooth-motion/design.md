# Smooth motion: design

React Native's own `Animated`, which the slide button uses already. It runs outside the app's code where Android allows it, so it stays smooth while the app is busy. Reanimated is not needed.

| Part | What |
|---|---|
| `src/lib/rules/motion.ts` (new) | The 3 lengths: 120, 180 and 250 ms. One place for all of them |
| `src/lib/use-motion.ts` (new) | A value that moves to its new place, or jumps if the phone asks for less motion |
| `src/components/fade.tsx` (new) | Fades new content in. Used by the pages on `/`, the cards and the parts of the Lock page |
| `src/app/_layout.tsx` | Main pages: `fade` in place of `none` |
| `bottom-bar.tsx` | The bar moves the orange mark. Each page has its own bar, so the mark starts at the page you came from |
| `switch.tsx`, `choice-card.tsx`, `bar-chart.tsx`, `sheet.tsx` and the buttons | Use the two new parts |
| `BlockedCover.kt`, `FloatingTimer.kt` | Fade out when they leave |

- New content fades in and the old one goes at once. Two copies of a page never run at the same time.
- No database, permission or lock rule changes.
