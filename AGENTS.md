# Focus App: rules for AI agents

## Start of every session
1. Read `PROGRESS.md`, then run `git log -5`.
2. Read any open folder in `docs/changes/`.
3. Read the 5 docs in `docs/`: PROJECT, TECHNICAL, DESIGN, DEVELOPMENT, DEPLOYMENT.
4. Carry on from the next unticked step. Never redo ticked steps.

## This project
- Personal use on one Android phone. One repo: this one.
- USDS backend options are BaaS, Express + MongoDB, and NestJS + Prisma. **This project uses none of them.** Data is in SQLite on the phone.
- Exceptions approved by the owner are listed in `docs/PROJECT.md`. Don't add a server, website, login, tracking or paid service without the owner's approval.
- The daily version never uses the internet.

## Change folders
- Every batch, new feature and upgrade gets `docs/changes/<name>/` with `proposal.md`, `specs.md`, `design.md` and `tasks.md`.
- No batch code before the owner approves the folder. A later change to it needs a new approval.
- Every rule in `specs.md` gets at least one test.
- After the owner approves the batch, move the folder to `docs/changes/archive/<date>-<name>/` and merge its rules into `docs/specs/<area>.md`.
- Small bug fixes and text changes don't need a folder.

## Build cycle
1. Write the change folder.
2. Owner approves it.
3. Copy the tasks into `PROGRESS.md` and set the pages to `building` in the screen map.
4. Failing test → code → passing test → commit.
5. Run all tests and the phone checklist.
6. Fix problems, then get a separate review.
7. Install the test version on the phone.
8. Update the docs.
9. Owner approves.
10. Archive the folder and install the daily version.

## PROGRESS.md
- Write the task and its checklist before starting it.
- After each step, tick it, add the commit hash and write what's next, in the same commit as the code.
- When a batch is approved, clear it down to "Batch N done. Next: Batch N+1."

## The lock
- The Kotlin module ends the lock, never a timer on a screen.
- Test every lock change on the real phone, in the test version and in a release build.
- Never block the home screen, Phone, emergency calls, the keyboard or phone Settings.
- The developer exit exists only in the test version.

## Skill map
This file comes first. Skill packs never override it.

| Step | Skill pack |
|---|---|
| Batch 0 setup | Context7 · Expo Skills |
| Change folder | Superpowers writing-plans, written into `docs/changes/<name>/tasks.md`, no new interview |
| Building | Superpowers test-driven-development · Context7 before any library API · Vercel React Native skills |
| Review | Superpowers requesting-code-review |
| Bugs | Superpowers systematic-debugging |
| New feature not in the docs | Superpowers brainstorming, then add it as a later batch with the owner's OK |

If a pack isn't installed, use the official docs and follow the same steps.

## Code standards
- Clear names. One or two header lines on every source file. Doc comments on every exported function, component and hook.
- Comments say why, not what.
- TypeScript strict. No `any`, unused variables, floating promises or `console.log`.
- Features live in `src/features/<feature>/`. All data access goes through `src/lib/api/`.
- Prettier, ESLint and Gitleaks run before each commit.
- Add a dependency only when needed, and log why in `docs/DEVELOPMENT.md`.

## Git
- `main` is always installable. Use short branches (`feat/`, `fix/`, `chore/`) and Conventional Commits.
- GitHub is optional. If the owner wants it, use a private repo, with checks on every pull request.

## Never
- Approve a batch for the owner, or install over the daily version without their OK.
- Uninstall the daily version. It erases the owner's history.
- Put secrets or the signing key in git, docs or chat.
- Lose or reset data in a migration.

## Commands
`pnpm dev` · `pnpm test` · `pnpm lint` · `pnpm typecheck` · `pnpm build`

`pnpm build` makes the test version, `pnpm build:daily` the daily one. Never install either while a lock is running on the phone.

## Folders
```
docs/          5 docs, specs/ and changes/
design/        flow, schema, screen map, wireframes
ui-ref/        the owner's mockup
ui-theme/      colors, fonts, logo, icon
src/app/       screens (Expo Router)
src/components/ shared parts: text, button, card, switch, sheet, page
src/features/<feature>/
src/lib/api/   the only way to reach data and the lock
src/lib/db/    SQLite tables and migrations
src/lib/rules/ the rules for the dial, Suitcase, parachutes and sessions
modules/       the Kotlin lock module
tests/
```
