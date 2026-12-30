# Project notes

Read this first when continuing work on the app. It holds what was decided and what was learned from a real router, so nothing depends on an old chat.

## Rules

- For anyone, in plain words. No wording tied to a home, a shop or a person
- Arabic (default, Egyptian) and English, light theme only, three tabs: home, devices, settings
- Design first, then build. Group changes into few versions
- Nothing that uses up the data plan or needs the app open all day. The speed test is the exception: it is optional and says how much it uses
- What the router does not allow is left out of the app
- Left out on purpose: app lock, data usage, QR as a main feature, automatic restart, guest network, upload limits, changing the router page password, iPhone version
- Never touch Restore or Upgrade on the router

## Signing in and out

- Every saved router is an equal card with its own button (`ui/login.js`). User and password fields open inside a card only when they are wrong or the pencil is tapped
- Sign out (last row in settings) closes the router's session and stops the automatic sign-in. The username and password stay saved, so one tap signs in again
- The saved password is never handed to the interface, only shown as dots
- The version number shows under every sign-in page

## Making a new version

1. Change the files in `ui/`, `assets/router.js` or `src/`
2. Raise `versionCode` and `versionName` in `AndroidManifest.xml`. The number in the app comes from there
3. Push to `main`. GitHub tests, builds, signs and adds the APK under Releases

The signing key lives in the repository secrets `KEYSTORE_B64` and `KEYSTORE_PASS`, with a private copy kept by the owner. Never commit it. App id `app.myrouter.dg8045` and the key must stay the same, or phones refuse the update.
Release certificate SHA-256: `564c60c0b34ca537a0047c1ff7815562cb21d268f7a01a72a94c7b924a5835e2`

## The router (DG8045, V100R018C55B518)

- `https://192.168.1.1`, self-signed certificate, one signed-in person at a time, 2.4 GHz only
- JSON answers come as `while(1); /*...*/`
- The app opens the router's own pages in a hidden WebView and fills them like a person (`assets/router.js`)
- One sign-in attempt only, because the router locks after wrong passwords
- Saving the MAC filter restarts the Wi-Fi for a few seconds for everyone
- Device names on the router: English letters, digits, `-` and `_`; no spaces, no duplicates, 64 at most
- `Rssi` is in dBm: -62 and up is strong, -74 and up is medium, lower is weak
- The log holds the last 100 lines or so and is sometimes empty on the first read
- The phone's own device is found by its IP, else by the newest "login from ... successfully" log line, else the user picks it

## Tested on a real router

- 1.1: device list, line data, device activity, speed test, channel scan, router name change, block and allow
- 1.4: internet hours (chosen weekdays, added, read back and deleted), sign out, sign in with the saved details. None of these interrupts the Wi-Fi

Tested on a fake router only, because they do or may interrupt the Wi-Fi: allowed devices only, channel change, Wi-Fi name and password, WPS, restart.

## To do

- On a device that already has internet hours, the hours button opens a blank new one. It should show the existing one, with delete
