# <a href="https://onesignal.com"><img src="https://raw.githubusercontent.com/OneSignal/sdk-shared/main/assets/onesignal_logo_icon.png" alt="OneSignal" height="32" align="absmiddle"></a> OneSignal-Cordova-SDK

[![npm version](https://img.shields.io/npm/v/onesignal-cordova-plugin.svg)](https://www.npmjs.com/package/onesignal-cordova-plugin) [![npm downloads](https://img.shields.io/npm/dm/onesignal-cordova-plugin.svg)](https://www.npmjs.com/package/onesignal-cordova-plugin)

The [Cordova](https://cordova.apache.org/) and [Ionic](https://ionicframework.com/) plugin for [OneSignal](https://onesignal.com/), providing push notifications, in-app messaging, live activities, and more.

## Install

Cordova:

```bash
cordova plugin add onesignal-cordova-plugin
```

Ionic with Capacitor:

```bash
npm install onesignal-cordova-plugin
npx cap sync
```

See the setup guides for [Cordova](https://documentation.onesignal.com/docs/cordova-sdk-setup) and [Ionic](https://documentation.onesignal.com/docs/ionic-sdk-setup) for credentials and native project configuration.

### iOS: Swift Package Manager recommended

CocoaPods trunk became read-only on December 2, 2026, so new OneSignal iOS SDK versions are published only through Swift Package Manager. CocoaPods installs still work but stay on OneSignal iOS SDK 5.8.1 and will not receive iOS fixes or features. CocoaPods support will be removed in the next major release.

To migrate an existing CocoaPods app:

1. Switch the iOS project to Swift Package Manager.
   - Cordova: upgrade to `cordova-ios` 8 or newer, for example `cordova platform rm ios && cordova platform add ios@8`.
   - Capacitor: upgrade to Capacitor 8.4.0 or newer and run `npx cap spm-migration-assistant`. See the [Capacitor SPM guide](https://capacitorjs.com/docs/ios/spm).
2. Remove every `OneSignalXCFramework` pod from your `Podfile`, including any in a Notification Service Extension or Live Activity widget target. If nothing else needs CocoaPods, run `pod deintegrate` and delete the `Podfile` and `Podfile.lock`; otherwise run `pod install`.
3. If you have a Notification Service Extension or Live Activity widget, add the `https://github.com/OneSignal/OneSignal-XCFramework` package in Xcode with the rule **Up to Next Major Version** from `5.8.1`: `OneSignalExtension` for the extension and `OneSignalFramework` for the widget.
4. Run `cordova prepare ios` or `npx cap sync ios`.

## Excluding optional native modules

If your app does not use `OneSignal.Location` or `OneSignal.InAppMessages`, you can exclude those native OneSignal modules from iOS and Android builds.

| Environment variable                | Excludes               | Behavior when excluded                                                                                  |
| ----------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------- |
| `ONESIGNAL_DISABLE_LOCATION`        | Location module        | `OneSignal.Location` calls are ignored and `isShared()` resolves `false`.                               |
| `ONESIGNAL_DISABLE_IN_APP_MESSAGES` | In-app messages module | `OneSignal.InAppMessages` calls are ignored, no in-app messages display, `getPaused()` resolves `true`. |

Set the variable to `true` in the environment before installing the plugin or syncing native platforms, and keep it set for Xcode and Gradle builds, since both read it at build time. The value is case-insensitive, and `1` is also accepted. The variables can be combined. CocoaPods builds always include the in-app messages module.

```bash
ONESIGNAL_DISABLE_LOCATION=true cordova plugin add onesignal-cordova-plugin
ONESIGNAL_DISABLE_LOCATION=true cordova platform add ios

# or with Capacitor
ONESIGNAL_DISABLE_LOCATION=true npx cap sync
ONESIGNAL_DISABLE_LOCATION=true npx cap run ios --no-sync
```

In CI, set it once at the job or step level so Xcode and Gradle inherit it:

```yaml
env:
  ONESIGNAL_DISABLE_LOCATION: true
  ONESIGNAL_DISABLE_IN_APP_MESSAGES: true
```

If the variable is missing when Gradle builds, Android silently includes the module again.

### Applying the change

If you change a variable in an existing project, clear the native dependency state and re-resolve in a shell where the variable is exported. For example, with Capacitor:

```bash
rm -rf ios/App/App.xcodeproj/project.xcworkspace/xcshareddata/swiftpm/Package.resolved
ONESIGNAL_DISABLE_LOCATION=true xcodebuild -resolvePackageDependencies \
  -project ios/App/App.xcodeproj -derivedDataPath ios/App/build
```

> [!IMPORTANT]
> When using Xcode or Android Studio, launch the IDE from a terminal that has the variables exported. An IDE launched from the Dock/Finder does not inherit variables set only in your shell profile.

## Usage

```ts
import OneSignal from 'onesignal-cordova-plugin';

OneSignal.initialize('YOUR_ONESIGNAL_APP_ID');
OneSignal.Notifications.requestPermission(true);
```

In plain Cordova apps, the plugin is also available as the global `OneSignal` after `deviceready`. See [`examples/demo`](examples/demo) for a full Ionic Capacitor example.

## API

See the [Client SDK Reference](https://documentation.onesignal.com/docs/sdk-reference) for all available methods.

## Support

- Change log: [releases](https://github.com/OneSignal/OneSignal-Cordova-SDK/releases)
- SDK bugs and feature requests: [GitHub issues](https://github.com/OneSignal/OneSignal-Cordova-SDK/issues)
- Account issues: contact support from the [OneSignal dashboard](https://onesignal.com)
