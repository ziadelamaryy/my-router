# My Router

A small Android app (Arabic and English) that controls a Huawei DG8045 router from a phone on the same Wi-Fi.

**Works with the Huawei DG8045 only** (tested on Vodafone Egypt firmware V100R018C55B518). Other models are recognised and refused. This project is not affiliated with Huawei or Vodafone.

## What it does

- Shows connected devices, their signal and when they joined
- Blocks a device, or lets only chosen devices in
- Sets internet hours per device and weekday
- Changes a device's name in the router
- Shows line quality, runs a speed test and finds a quieter channel
- Changes the Wi-Fi name and password, turns WPS on or off, restarts the router

## Privacy

- The app talks to private network addresses only, except for the speed test, which you start yourself
- Router sign-in details are encrypted on the phone with Android Keystore
- The router's certificate is remembered on first use, and a changed one is reported
- No accounts, ads or analytics

## Install

Download the APK from the latest release and open it on an Android 6 or newer phone. Sign in with the router page's username and password, which are not the Wi-Fi password.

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
- `src/`: sign-in, certificate check, storage, speed test
- `docs/NOTES.md`: decisions, router facts and how to release
- `test/`: Playwright tests against a fake router. Run from the root, like `node test/ui.js`

## Credits

IBM Plex Sans Arabic (SIL Open Font License 1.1) and Lucide icons (ISC License).
