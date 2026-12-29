# Focus App: installing on the phone

Status: Draft 2 · 2026-12-29

There is no hosting, store or paid account. The running cost is $0.

## What is needed
- The owner's Android phone, on Android 10 or newer.
- A USB cable that carries data.
- This Mac, which already has Android's build tools.

## First-time phone setup (owner)
1. Open Settings → About phone and tap Build number 7 times.
2. Open Developer options and turn on USB debugging.
3. Connect the phone to the Mac and tap Allow on the phone.

Names can differ a little between phone brands.

## Installing
1. Build the test version on this Mac and install it over USB.
2. The owner tries it and approves the batch.
3. Build the daily version and install it over the old one. History is kept.

Android may warn about an app from outside the Play Store. That is expected here.

## The signing key
Android only updates an app that was signed with the same key. If the key is lost, the daily version must be uninstalled first, and its history is lost.
- The key and its password are in the `signing` folder, next to `focus-app-mobile`. They never go into git.
- The owner keeps a copy of that folder somewhere safe, such as a password manager or a USB stick.
- Never create a new key to replace a lost one without telling the owner what is lost.

Build commands: `pnpm build` makes `dist/focus-app-test.apk`, `pnpm build:daily` makes `dist/focus-app.apk`.

The daily version is also published as a release on GitHub (`Tabrezhira/Focus-App`, public). The build leaves this Mac's folder names out of it. Never upload the `signing` folder.

## Settings files
None. The app has no secrets and needs no `.env` file.

## Going back
Android doesn't install an older version over a newer one without losing data. Fix problems with a new version instead.

## Backups
The app's data is only on the phone. Uninstalling the app or resetting the phone erases it.

## Checklist before the daily version is updated
- [ ] All tests pass and there are no critical bugs
- [ ] The phone checklist passes
- [ ] A lock survives closing the app and restarting the phone
- [ ] Updating from the previous version keeps all history
- [ ] The developer exit is not in this version
- [ ] Phone calls and phone Settings open during a lock
- [ ] No secrets or signing key in git (Gitleaks clean)
- [ ] Owner approves the install
