# OneSignal Cordova No-IAM SPM Demo

This lightweight runnable example shows how to integrate OneSignal push with Swift Package Manager without linking the `OneSignalInAppMessages` native module.

The demo uses Android package `com.onesignal.example` and iOS bundle id `com.onesignal.example`.

Run it with:

```sh
vp run ios
vp run android
```

## Setup

The demo uses the shared OneSignal demo app (`1154c350-e715-4b71-a58b-1b84b6745baa`) by default. To use your own app, copy `.env.example` to `.env` and set `VITE_ONESIGNAL_APP_ID`:

```sh
cp .env.example .env
```

The `setup` script exports `ONESIGNAL_DISABLE_IN_APP_MESSAGES=true` before packing the local Cordova plugin and running Capacitor sync, so Android Gradle and iOS Swift Package Manager resolve OneSignal without the in-app messages module.

This demo requires Capacitor 8.4.0 or newer for Cordova plugin SPM package support. If an existing generated `ios/` folder is using CocoaPods, delete it before running setup so Capacitor recreates it with SPM.

If you run `vpx cap sync`, Xcode, `xcodebuild`, Android Studio, or `./gradlew` manually, set `ONESIGNAL_DISABLE_IN_APP_MESSAGES=true` in that environment too.

## App Code

`src/App.tsx` initializes OneSignal, requests notification permission, and sends a test notification without calling the `OneSignal.InAppMessages` namespace during normal app flow. The optional test button calls the trigger and pause APIs to confirm the no-IAM bridge resolves safely; `getPaused()` resolves `false`.
