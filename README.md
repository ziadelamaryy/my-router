# My Router

A small app for Android and iPhone (Arabic and English) that controls a Huawei DG8045 router from a phone on the same Wi-Fi.

**Works with the Huawei DG8045 only** (tested on Vodafone Egypt firmware V100R018C55B518). Other models are recognised and refused. This project is not affiliated with Huawei or Vodafone.

## What it does

- Shows connected devices, their signal and when they joined
- Blocks a device, or lets only chosen devices in
- Sets internet hours per device and weekday
- Changes a device's name in the router
- Shows line quality, runs a speed test and finds a quieter channel
- Changes the Wi-Fi name and password, turns WPS on or off, restarts the router

## Privacy

- The app talks to private network addresses only, except for the speed test, which you start yourself, and the check for a new version
- The router password is kept in Android Keystore or the iPhone Keychain
- Android remembers the router's certificate and reports a changed one. On iPhone the router's serial number is compared instead
- The app asks GitHub for the latest version number when it opens. Nothing about you or your router is sent
- No accounts, ads or analytics

## Install

Sign in with the router page's username and password, which are not the Wi-Fi password.

**Android 6 or newer:** download the APK from the [latest release](https://github.com/ziadelamaryy/my-router/releases/latest) and open it. From version 1.6 the app offers new versions itself.

**iPhone:**

1. Install the free [Scriptable](https://apps.apple.com/us/app/scriptable/id1405459188) app
2. Download [MyRouter.scriptable](https://github.com/ziadelamaryy/my-router/releases/latest/download/MyRouter.scriptable) and open it with Scriptable
3. On the router's Wi-Fi, run My Router and allow Local Network when asked

The iPhone version updates itself: a new version is downloaded in the background and used the next time it opens.

## Build

On Ubuntu:

    sudo apt install npm default-jdk python3 aapt apksigner zipalign dalvik-exchange libandroid-23-java librsvg2-bin
    npm install

    bash build.sh

This signs with a throwaway key. To sign a release, keep your own key outside the repository:

    KEYSTORE=/path/to/my.keystore KEYSTORE_PASS=... bash build.sh

## Code

- `ui/`: the interface. `ui/build.py` joins it into `assets/index.html` and draws the icons
- `assets/router.js`: works the router's own pages
- `src/`: Android only: sign-in, certificate check, storage, speed test
- `ios/`: iPhone only. `node ios/build.js` builds it, after `python3 ui/build.py`
- `docs/NOTES.md`: decisions, router facts and how to release
- `test/`: Playwright tests against a fake router. Run from the root, like `node test/ui.js`

## Credits

IBM Plex Sans Arabic (SIL Open Font License 1.1) and Lucide icons (ISC License).
