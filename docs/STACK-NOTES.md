# Focus App: stack notes

Status: Checked 2026-12-29, then cut down for personal use on one Android phone

Context7 was not available, so this check used the npm registry and official docs directly. Nothing here has been run on a phone yet.

## Versions to use

| Library | Use | Newest | Why not the newest |
|---|---|---|---|
| Expo SDK | 58.1.x | 58.1.5 | |
| React Native | 0.88.x | 0.89.1 | Expo 58 is built for 0.88 |
| React | 19.3.0 | 19.3.1 | Expo pins 19.3.0 |
| TypeScript | 6.0.x | 7.1.2 | `typescript-eslint` supports versions below 6.1 |
| ESLint | 9.39.x | 10.17.0 | `eslint-plugin-react` and `eslint-plugin-import` don't list version 10 |
| Zod | 4.6.x | 4.6.7 | |
| Vitest | 5.1.x | 5.1.2 | |
| pnpm | 10.27.0, pinned | 12.31.0 | Already installed here |
| Node.js | 26.14 | | Already installed here, and Expo 58 accepts it |

## Expo SDK 58
- Works on Android 7 and newer. We use Android 10 and newer.
- This Mac already has the Android tools (version 37) that Expo 58 builds with.
- Code shrinking (R8) is off in the generated project, although the changelog says it is on by default. We leave it off. The lock is still tested in a release build.
- [SDK 58 changelog](https://expo.dev/changelog/sdk-58) · [version table](https://docs.expo.dev/versions/v58.0.0)

## Blocking
- **Method:** a foreground service checks which app is open through Usage access, then covers blocked apps with our page. [Example write-up](https://dev.to/rexa/how-to-block-apps-on-android-without-an-accessibilityservice-5gog)
- **What you notice:** a blocked app can show for up to about 1 second, and a notification stays visible during a lock.
- **Main risk:** some phone brands stop background services to save battery. Batch 0 tests this on the owner's phone.
- **Backup method:** the accessibility service. Google Play's limits on it don't matter for a personal app, but it can read the screen, and Android may ask for an extra step to allow it for an app from outside the store.
- **After a restart:** a service may start on boot. The `specialUse` type isn't named among the blocked types on the page checked, so confirm it on the phone. [Service types](https://developer.android.com/develop/background-work/services/fgs/service-types)
- **Routines:** starting a lock in the background needs an exact alarm, which must be allowed by hand. [Alarms](https://developer.android.com/develop/background-work/services/alarms) · [background start rules](https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start)
- **Not confirmed:** whether newer Android security modes affect these permissions.

## Skill packs
- **Installed:** Vercel React Native skills.
- **Missing:** Superpowers, Context7, Expo Skills and Gitleaks. Batch 0 installs them only with the owner's OK.

## Fixes from the stack check

| # | Fix | Result |
|---|---|---|
| 1 | Block with Usage access and a cover page | Applied |
| 2 | Launch Android first | Android only now |
| 3 | Never block the home screen, Phone, emergency calls, keyboard or phone Settings | Applied |
| 4 | Android 10 and newer | Applied |
| 5 | Permission checklist on Allow access | Applied |
| 6 | Google cloud backup off | Applied |
| 7 | Trim crash reports | Not needed, Sentry removed |
| 8 | Lock uses the phone's internal timer | Applied |
| 9 | Separate staging and live websites | Not needed, website removed |
| 10 | Website headers, fonts and offline page | Not needed, website removed |
