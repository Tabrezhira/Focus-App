# Focus App: development

Status: Draft 2 · 2026-12-29

## Batch plan

| Batch | What | Status | Change folder | Change folder approved | Owner approved |
|---|---|---|---|---|---|
| 0 | Setup, tests, first install, and a blocking test on the owner's phone | Not started | None needed | n/a | No |
| 1 | Lock and Settings | Not started | `docs/changes/batch-1-lock/` | No | No |
| 2 | Tower | Not started | `docs/changes/batch-2-tower/` | No | No |
| 3 | Routines | Not started | `docs/changes/batch-3-routines/` | No | No |

Batch 0 tests blocking first because it is the biggest risk. If it isn't reliable on the owner's phone, stop and show the owner the options before Batch 1.

## Definition of done
- Every rule in the change folder has a passing test.
- Lint, types, tests and the build pass, and a separate review is done.
- The phone checklist passes on the owner's phone.
- Docs, `PROGRESS.md` and the screen map are up to date.
- The owner has tried the test version and approved it.

## Features
- **Completed:** none yet.
- **Pending:** Lock, Settings, Tower, Routines.

## Known issues
None yet.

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

## Open questions
1. Which Android phone, and which Android version? Needed to start Batch 0.
