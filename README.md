<p align="center">
  <img src="https://media.onesignal.com/cms/Website%20Layout/logo-red.svg"/>
</p>

## Setup

Install clang-format (21.1.3) e.g. `brew install clang-format`.

### OneSignal Cordova Push Notification Plugin

[![npm version](https://img.shields.io/npm/v/onesignal-cordova-plugin.svg)](https://www.npmjs.com/package/onesignal-cordova-plugin) [![npm downloads](https://img.shields.io/npm/dm/onesignal-cordova-plugin.svg)](https://www.npmjs.com/package/onesignal-cordova-plugin)

---

#### ⚠️ Migration Advisory for current OneSignal customers

Our new [user-centric APIs and v5.x.x SDKs](https://onesignal.com/blog/unify-your-users-across-channels-and-devices/) offer an improved user and data management experience. However, they may not be at 1:1 feature parity with our previous versions yet.

If you are migrating an existing app, we suggest using iOS and Android’s Phased Rollout capabilities to ensure that there are no unexpected issues or edge cases. Here is the documentation for each:

- [iOS Phased Rollout](https://developer.apple.com/help/app-store-connect/update-your-app/release-a-version-update-in-phases/)
- [Google Play Staged Rollouts](https://support.google.com/googleplay/android-developer/answer/6346149?hl=en)

If you run into any challenges or have concerns, please contact our support team at support@onesignal.com

---

[OneSignal](https://onesignal.com/) is a free email, sms, push notification, and in-app message service for mobile apps. This plugin makes it easy to integrate your [Cordova](http://cordova.apache.org/) based (e.g. [Ionic](http://ionicframework.com/), [PhoneGap](https://phonegap.com/), and PhoneGap Build app with OneSignal.

<p align="center"><img src="https://app.onesignal.com/images/android_and_ios_notification_image.gif" width="500" alt="Cordova Notification"></p>

#### Installation and Setup

See the [Documentation](https://documentation.onesignal.com/docs) for installation and setup instructions:

- Cordova: https://documentation.onesignal.com/docs/cordova-sdk-setup
- Ionic: https://documentation.onesignal.com/docs/ionic-sdk-setup

#### API

See OneSignal's [Client SDK Reference](https://documentation.onesignal.com/docs/sdk-reference) page for a list of all available methods.

#### iOS: CocoaPods is deprecated, switch to Swift Package Manager

CocoaPods trunk became read-only on December 2, 2026, so new OneSignal iOS SDK versions are published only through Swift Package Manager. CocoaPods installs of this plugin stay on OneSignal iOS SDK 5.8.1 and won't get newer iOS fixes or features. CocoaPods support will be removed in the next major release.

Cordova apps on `cordova-ios` 8 or newer, and Capacitor apps on Capacitor 8.4.0 or newer using Swift Package Manager, resolve this plugin through its `Package.swift`. To migrate an existing app:

1. Switch the iOS project to Swift Package Manager.
   - Cordova: upgrade to `cordova-ios` 8 or newer, for example `cordova platform rm ios && cordova platform add ios@8`.
   - Capacitor: upgrade to Capacitor 8.4.0 or newer and run `npx cap spm-migration-assistant`. See the [Capacitor SPM guide](https://capacitorjs.com/docs/ios/spm).
2. Remove every `OneSignalXCFramework` pod from your `Podfile`, including any in a Notification Service Extension or Live Activity widget target.
   - If other plugins still need CocoaPods, run `pod install` in the iOS project directory.
   - If nothing else needs CocoaPods, run `pod deintegrate` in the iOS project directory and delete the `Podfile` and `Podfile.lock`.
3. If you have a Notification Service Extension or Live Activity widget, add the `https://github.com/OneSignal/OneSignal-XCFramework` package in Xcode with the rule **Up to Next Major Version** from `5.8.1`. The plugin pins an exact version in its `Package.swift`, and this range lets Xcode resolve to that pin, so plugin updates don't require changing it. Link `OneSignalExtension` to the extension target and `OneSignalFramework` to the widget target.
4. Run `cordova prepare ios` (Cordova) or `npx cap sync ios` (Capacitor). This adds the plugin's Swift package to your Xcode project.

#### Manual iOS Dependency Tests

Use this check from a clean checkout when changing iOS dependency resolution:

```bash
vp install
vp run build

TMP_DIR=$(mktemp -d)
vpx cordova create "$TMP_DIR/spm-app" com.onesignal.spmtest SPMTest
cd "$TMP_DIR/spm-app"
vpx cordova platform add ios@8
vpx cordova plugin add /path/to/OneSignal-Cordova-SDK
vpx cordova prepare ios

# The OneSignal pod should be skipped when SPM is active.
! grep -R "OneSignalCordovaDependencies" platforms/ios/Podfile

APP_NAME=$(basename platforms/ios/*.xcodeproj .xcodeproj)
xcodebuild -resolvePackageDependencies -project "platforms/ios/${APP_NAME}.xcodeproj"
xcodebuild -workspace "platforms/ios/${APP_NAME}.xcworkspace" \
  -scheme "$APP_NAME" \
  -configuration Debug \
  -sdk iphonesimulator \
  -destination 'generic/platform=iOS Simulator' \
  -derivedDataPath build \
  -quiet build \
  CODE_SIGNING_ALLOWED=NO \
  COMPILER_INDEX_STORE_ENABLE=NO
```

Replace `/path/to/OneSignal-Cordova-SDK` with the path to this repository. A passing test resolves `OneSignal-XCFramework` through SPM and builds without adding `OneSignalCordovaDependencies` to the Podfile.

#### Disabling OneSignal Location

If your app does not use `OneSignal.Location`, you can exclude the native OneSignal location module from Android and iOS builds.

Set `ONESIGNAL_DISABLE_LOCATION=true` in the environment before installing the plugin or syncing native platforms, because this flag is read when native dependencies are resolved. The value is case-insensitive, and `1` is also accepted. For iOS, also set the flag for the actual Xcode build process so `Package.swift` is evaluated with location disabled.

```bash
ONESIGNAL_DISABLE_LOCATION=true cordova plugin add onesignal-cordova-plugin
ONESIGNAL_DISABLE_LOCATION=true cordova platform add ios
ONESIGNAL_DISABLE_LOCATION=true cordova platform add android
```

Capacitor apps do not need to edit `CapApp-SPM/Package.swift`; run Capacitor sync in an environment where the flag is set:

```bash
ONESIGNAL_DISABLE_LOCATION=true npx cap sync ios
ONESIGNAL_DISABLE_LOCATION=true npx cap sync android
ONESIGNAL_DISABLE_LOCATION=true npx cap run ios --no-sync
```

In CI, set the flag once at the job or step level so Xcode and Gradle inherit it:

```yaml
env:
  ONESIGNAL_DISABLE_LOCATION: true
```

With the location module disabled, calls to `OneSignal.Location` are ignored and `OneSignal.Location.isShared()` resolves `false`.

If you change this setting in an existing project, clear the relevant native dependency state and re-resolve in a shell where the variable is exported.

For Capacitor:

```bash
rm -rf ios/App/App.xcodeproj/project.xcworkspace/xcshareddata/swiftpm/Package.resolved
ONESIGNAL_DISABLE_LOCATION=true xcodebuild \
  -resolvePackageDependencies \
  -project ios/App/App.xcodeproj \
  -derivedDataPath ios/App/build
ONESIGNAL_DISABLE_LOCATION=true xcodebuild \
  -project ios/App/App.xcodeproj \
  -scheme App \
  -derivedDataPath ios/App/build
```

When using Xcode or Android Studio, launch the IDE from a terminal that has `ONESIGNAL_DISABLE_LOCATION` exported. An IDE launched from the Dock/Finder does not inherit variables set only in your shell profile.

#### Disabling OneSignal In-App Messages

If your app does not use in-app messages, you can exclude the native OneSignal in-app messages module, including its web view, from Android Gradle and iOS Swift Package Manager builds. CocoaPods builds always include it. Set `ONESIGNAL_DISABLE_IN_APP_MESSAGES=true` the same way as `ONESIGNAL_DISABLE_LOCATION` above: before installing the plugin or syncing native platforms, and for the actual Xcode and Gradle builds, since both read it at build time. Both flags can be set together.

```bash
ONESIGNAL_DISABLE_IN_APP_MESSAGES=true npx cap sync ios
ONESIGNAL_DISABLE_IN_APP_MESSAGES=true npx cap sync android
ONESIGNAL_DISABLE_IN_APP_MESSAGES=true npx cap run ios --no-sync
ONESIGNAL_DISABLE_IN_APP_MESSAGES=true npx cap run android --no-sync
```

If the flag is missing when Gradle builds, Android silently includes the in-app messages module again.

With the in-app messages module disabled, calls to `OneSignal.InAppMessages` are ignored, no in-app messages are shown, and `OneSignal.InAppMessages.getPaused()` resolves `true`. Changing the setting in an existing project requires re-resolving native dependencies, as described above.

#### Change Log

See this repository's [release tags](https://github.com/OneSignal/OneSignal-Cordova-SDK/releases) for a complete change log of every released version.

#### Support

Please visit this repository's [Github issue tracker](https://github.com/OneSignal/OneSignal-Cordova-SDK/issues) for feature requests and bug reports related specificly to the SDK.
For account issues and support please contact OneSignal support from the [OneSignal.com](https://onesignal.com) dashboard.

#### Demo Projects

To make things easier, we have published an Ionic Capacitor React demo app in the [`examples/demo`](examples/demo) folder of this repository.

Legacy (Player Model) demo projects:

- [Cordova](https://github.com/OneSignal/OneSignal-Cordova-Example)
- [Ionic](https://github.com/OneSignal/OneSignal-Ionic-Example)

#### Supports:

- Cordova, Ionic, Ionic Capacitor, and Phonegap
- Android 4.1 (API Level 16) through 12 (API Level 31), and Amazon FireOS
- iOS 9 - 15
