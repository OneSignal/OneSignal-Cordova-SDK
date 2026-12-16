# OneSignal Cordova Sample App - Build Guide

This document extends the shared build guide with Ionic React + Capacitor-specific details.

**Read the shared guide first:**
https://raw.githubusercontent.com/OneSignal/sdk-shared/refs/heads/main/demo/build.md

Replace `{{PLATFORM}}` with `Cordova` everywhere in that guide. Everything below either overrides or supplements sections from the shared guide.

Despite the SDK repo name (`OneSignal-Cordova-SDK`), this demo is **Ionic React + Capacitor**. There is no `config.xml` and no Cordova CLI workflow. Do not add `cordova-android`, `cordova-ios`, or `cordova.platforms` to this Capacitor demo.

---

## Project Setup

Create a new Ionic React + Capacitor project at `examples/demo/`:

```bash
cd examples
npx @ionic/cli start demo blank --type=react --no-interactive
```

- TypeScript strict mode enabled
- Module-scoped `useOneSignal()` hook owns SDK state (no repository class, no Context+reducer)
- Separate component files per section
- Support both Android and iOS native targets
- Top header: fixed/sticky, standard 56dp toolbar height (+ safe-area top inset), OneSignal logo SVG + separate `Cordova` text

App bar logo: import as URL and render `<img src={oneSignalLogo} />`.

```tsx
import oneSignalLogo from '../assets/onesignal_logo.svg';

<img className="brand-logo" src={oneSignalLogo} alt="OneSignal" />;
```

App icon generation:

```bash
bunx @capacitor/assets generate --iconBackgroundColor "#ffffff" --iconBackgroundColorDark "#000000"
bun run ios:sync
```

Local plugin setup: reference local plugin tarball through `examples/setup.sh` workflow.

### No-Location Demo

`examples/demo-no-location/` is a smaller Capacitor-hosted app that verifies the Cordova plugin can be built with `ONESIGNAL_DISABLE_LOCATION=true`.

Use it when testing the native dependency split:

```bash
cd examples/demo-no-location
vp run ios
vp run android
```

The demo setup script packs the local Cordova plugin, installs the app dependencies, creates native platforms if needed, and runs Capacitor sync with `ONESIGNAL_DISABLE_LOCATION=true` in the environment. Its normal app flow initializes OneSignal and requests push permission without calling `OneSignal.Location`; the explicit location test button confirms those calls resolve safely when the native location module is absent.

The main demo validates Swift Package Manager on iOS. `examples/setup.sh` packs the local Cordova plugin, syncs Capacitor, and prepares the generated Cordova plugin package that `CapApp-SPM` references. `examples/demo-no-location` validates the SPM dependency split because `ONESIGNAL_DISABLE_LOCATION` is evaluated by `Package.swift`.

### No-IAM Demo

`examples/demo-no-iam/` is the same minimal app built with `ONESIGNAL_DISABLE_IN_APP_MESSAGES=true`. Its normal app flow never calls `OneSignal.InAppMessages`; the explicit test button confirms trigger and pause calls resolve safely when the native in-app messages module is absent.

### vite-plus / vp toolchain

The demo's `package.json` scripts use `vp` (not plain `bun` or `vite`). `vite.config.ts` imports from `vite-plus` rather than `vite`:

```ts
import { defineConfig } from 'vite-plus';
```

Build script is `"build": "tsc && vp build"`. Plain `vite` / `@vitejs/plugin-legacy` / `terser` are not dependencies.

Package scripts:

```json
{
  "scripts": {
    "setup": "../setup.sh",
    "setup:android": "../setup.sh android",
    "setup:ios": "../setup.sh ios",
    "clean": "vp run clean:android && vp run clean:ios && rm -rf dist",
    "clean:android": "rm -rf android/.gradle android/build android/app/build android/app/src/main/assets/public .cap-sync-android.stamp",
    "clean:ios": "rm -rf ios/App/App/public ios/App/build ios/capacitor-cordova-ios-plugins .cap-sync-ios.stamp",
    "preandroid": "vp run setup:android",
    "preios": "vp run setup:ios",
    "predev:android": "vp run setup:android",
    "predev:ios": "vp run setup:ios",
    "build": "tsc && vp build",
    "android:sync": "vpx cap sync android",
    "ios:sync": "vpx cap sync ios",
    "ios:resolve": "xcodebuild -resolvePackageDependencies -project ios/App/App.xcodeproj",
    "android": "vpx cap run android --no-sync",
    "ios": "vpx cap run ios --no-sync",
    "dev:android": "../dev.sh android",
    "dev:ios": "../dev.sh ios"
  }
}
```

`android` and `ios` install the built web bundle, so rerun them to see changes. `dev:android` and `dev:ios` use live reload: `../dev.sh` starts `vp dev` and the app loads from it over `localhost`, which works when a firewall blocks the Mac's network address. `dev:ios` is simulator only.

### Dependencies (package.json)

Runtime:

- `@capacitor/core`, `@capacitor/android`, `@capacitor/ios`
- `@capacitor/keyboard` -- nothing imports it, but without it on iOS the web view isn't resized and the buttons of long dialogs end up behind the keyboard
- `@ionic/react`
- `react`, `react-dom`

Icons are Material paths in `src/components/Icon.tsx`; there is no icon package. The status bar style is set with `SystemBars` from `@capacitor/core`.

Dev:

- `@capacitor/cli`
- `onesignal-cordova-plugin` as `file:../../onesignal-cordova-plugin.tgz`
- `typescript`, `@vitejs/plugin-react`

Build tooling (`vite-plus`) is invoked as `vp` from package scripts -- it is not a listed devDependency.

Do not add `cordova-android`, `cordova-ios`, or `cordova.platforms` to this Capacitor demo.

### Environment variables

Vite env vars are read in `useOneSignal.ts` and `OneSignalApiService.ts`:

- `VITE_ONESIGNAL_APP_ID` -- OneSignal App ID. Falls back to `DEFAULT_APP_ID` (`config.ts`) if missing/empty.
- `VITE_ONESIGNAL_API_KEY` -- REST API key used by `OneSignalApiService` for push sends and Live Activity update/end.
- `VITE_ONESIGNAL_ANDROID_CHANNEL_ID` -- Android channel id for the `WithSound` notification template. Falls back to `DEFAULT_ANDROID_CHANNEL_ID`.

### Native Setup

```bash
npx cap add android
npx cap add ios
bun run setup && bun install && npx cap sync
```

Android `strings.xml`: set `app_name` and `title_activity_main` to `OneSignal Demo`.

The committed demo iOS project uses Swift Package Manager. If package resolution changes, run `vp run setup:ios` and `vp run ios:resolve` from `examples/demo`.

---

## OneSignal SDK API Mapping

Use the `OneSignal` object from `onesignal-cordova-plugin`:

| Operation                         | SDK Call                                                  |
| --------------------------------- | --------------------------------------------------------- |
| LoginUser(externalUserId, jwt?)   | `OneSignal.login(externalUserId, jwt)`                    |
| UpdateUserJwt(id, token)          | `OneSignal.updateUserJwt(id, token)`                      |
| LogoutUser()                      | `OneSignal.logout()`                                      |
| AddAlias(label, id)               | `OneSignal.User.addAlias(label, id)`                      |
| AddAliases(aliases)               | `OneSignal.User.addAliases(aliases)`                      |
| AddEmail(email)                   | `OneSignal.User.addEmail(email)`                          |
| RemoveEmail(email)                | `OneSignal.User.removeEmail(email)`                       |
| AddSms(number)                    | `OneSignal.User.addSms(number)`                           |
| RemoveSms(number)                 | `OneSignal.User.removeSms(number)`                        |
| AddTag(key, value)                | `OneSignal.User.addTag(key, value)`                       |
| AddTags(tags)                     | `OneSignal.User.addTags(tags)`                            |
| RemoveTags(keys)                  | `OneSignal.User.removeTags(keys)`                         |
| AddTrigger(key, value)            | `OneSignal.InAppMessages.addTrigger(key, value)`          |
| AddTriggers(triggers)             | `OneSignal.InAppMessages.addTriggers(triggers)`           |
| RemoveTriggers(keys)              | `OneSignal.InAppMessages.removeTriggers(keys)`            |
| ClearTriggers()                   | `OneSignal.InAppMessages.clearTriggers()`                 |
| SendOutcome(name)                 | `OneSignal.Session.addOutcome(name)`                      |
| SendUniqueOutcome(name)           | `OneSignal.Session.addUniqueOutcome(name)`                |
| SendOutcomeWithValue(name, value) | `OneSignal.Session.addOutcomeWithValue(name, value)`      |
| TrackEvent(name, properties)      | `OneSignal.User.trackEvent(name, properties)`             |
| SetLanguage(code)                 | `OneSignal.User.setLanguage(code)`                        |
| GetPushSubscriptionId()           | `await OneSignal.User.pushSubscription.getIdAsync()`      |
| GetPushSubscriptionToken()        | `await OneSignal.User.pushSubscription.getTokenAsync()`   |
| IsPushOptedIn()                   | `await OneSignal.User.pushSubscription.getOptedInAsync()` |
| OptInPush()                       | `OneSignal.User.pushSubscription.optIn()`                 |
| OptOutPush()                      | `OneSignal.User.pushSubscription.optOut()`                |
| ClearAllNotifications()           | `OneSignal.Notifications.clearAll()`                      |
| HasPermission()                   | `await OneSignal.Notifications.getPermissionAsync()`      |
| RequestPermission(fallback)       | `OneSignal.Notifications.requestPermission(fallback)`     |
| SetPaused(paused)                 | `OneSignal.InAppMessages.setPaused(paused)`               |
| SetLocationShared(shared)         | `OneSignal.Location.setShared(shared)`                    |
| RequestLocationPermission()       | `OneSignal.Location.requestPermission()`                  |
| SetConsentRequired(required)      | `OneSignal.setConsentRequired(required)`                  |
| SetConsentGiven(granted)          | `OneSignal.setConsentGiven(granted)`                      |
| GetExternalId()                   | `await OneSignal.User.getExternalId()`                    |
| GetOnesignalId()                  | `await OneSignal.User.getOnesignalId()`                   |

The demo uses the async getter variants (`getIdAsync`, `getTokenAsync`, `getOptedInAsync`, `getPermissionAsync`) instead of the synchronous property/getter forms.

---

## SDK Initialization & Observers

SDK init is module-scoped in `src/hooks/useOneSignal.ts` and waits on the Cordova `deviceready` event via an `onDeviceReady` promise. The demo does NOT gate calls on `Capacitor.isNativePlatform()`.

Initialization order (inside the one-shot `initOneSignal()`):

```typescript
OneSignal.Debug.setLogLevel(LogLevel.Verbose);
OneSignal.setConsentRequired(preferences.getConsentRequired());
OneSignal.setConsentGiven(preferences.getConsentGiven());
OneSignal.initialize(RESOLVED_APP_ID);

OneSignal.LiveActivities.setupDefault({
  enablePushToStart: true,
  enablePushToUpdate: true,
});

OneSignal.InAppMessages.setPaused(preferences.getIamPaused());
```

Restoration order:

- Consent flags BEFORE `OneSignal.initialize(...)`
- IAM paused AFTER initialize
- The external id and location shared are not restored: the SDK keeps both across launches, and the hook reads them with `getExternalId()` and `isShared()`

Event listeners (addEventListener pattern, registered inside the hook's `useEffect`):

```typescript
OneSignal.InAppMessages.addEventListener('willDisplay', handler);
OneSignal.InAppMessages.addEventListener('didDisplay', handler);
OneSignal.InAppMessages.addEventListener('willDismiss', handler);
OneSignal.InAppMessages.addEventListener('didDismiss', handler);
OneSignal.InAppMessages.addEventListener('click', handler);
OneSignal.Notifications.addEventListener('click', handler);
OneSignal.Notifications.addEventListener('foregroundWillDisplay', handler);
OneSignal.Notifications.addEventListener('permissionChange', handler);
OneSignal.User.pushSubscription.addEventListener('change', handler);
OneSignal.User.addEventListener('change', handler);
OneSignal.User.addEventListener('userJwtInvalidated', handler);
```

All listeners are removed in the `useEffect` cleanup.

---

## State Management (hook + provider)

- State lives in a single `useOneSignal()` hook (`src/hooks/useOneSignal.ts`) called once from `HomeScreen`. No Context+reducer, no repository class, no provider wrapper -- only a separate `ToastProvider` for snackbars.
- SDK init: module-scoped initialization in `useOneSignal.ts` waits on the Cordova `deviceready` event (via an `onDeviceReady` promise). The demo does NOT gate calls on `Capacitor.isNativePlatform()`.
- Restoration order: consent flags BEFORE `OneSignal.initialize(...)`; IAM paused AFTER initialize. The external id and location shared are read from the SDK, which keeps both across launches.
- Stale-result protection: `requestSequenceRef` in the hook drops out-of-date REST results.
- REST client: `OneSignalApiService` uses `CapacitorHttp` from `@capacitor/core` for push sends, user fetch, and Live Activity update/end. `TooltipHelper` uses `fetch` for the remote tooltip JSON.

### Persistence

- `PreferencesService` wraps `localStorage` for consent, IAM paused, and language
- Selected language code is persisted for display only; the SDK keeps its own language across launches
- The JWT from Login and Update User JWT is cached for the signed user fetch, along with the external id it belongs to. It's cleared on logout, and when the stored user's JWT is invalidated
- Login writes the external ID and JWT before calling `OneSignal.login`, since the user change can arrive right after and its fetch reads them back. A same-user login without a JWT keeps the cached one, as native keeps its token
- Fetches merge into the aliases, tags, emails and SMS lists. Writes held while the JWT was invalid can still be queued when a refetch returns, and replacing would drop them until the next login. A server value wins for an existing key, and a refetch never drops a row the server stopped returning; a switch to another user clears the lists first
- Every login, Update User JWT for the stored user, the user change listener and the initial load call `fetchUserDataFromApi`, the only place that sets and clears the loading state. It uses the signed `external_id` lookup when the stored user has a JWT, otherwise native's OneSignal ID, and skips the GET when there is neither yet or when native's external ID differs from the stored one (without privacy consent native ignores `login`). The signed lookup needs no OneSignal ID, so a returning user with a JWT loads even when iOS sends no user change. A 404 from it (Create User still held) is logged as info, and the user change listener fetches once native sends it
- An email or SMS removed right after a login with a JWT, before native has fetched the user, can still be on the server: the signed GET can list it before native's subscription store has it, and native skips removing a subscription it does not have. A refetch cannot tell this apart from a normal remove the server has not processed yet
- Triggers list (`triggersList`) is NOT persisted

---

## UI Notes

### Notification Permission

- Call `promptPush()` once in a startup `useEffect` (gated on `isReady`)

### User Section

- Rows: Status (Logged In / Anonymous), External ID, Language.
- Language is an `IonSelect` (`interface="popover"`, test id `user_language_dropdown`) with "Device Default" (code `''`) first, then the same language list as the Android/iOS demos. Selecting calls `OneSignal.User.setLanguage(code)`; the empty code resets the SDK to the device locale language.
- Logout and login (including a same-user login) reset the picker to Device Default by clearing the cached value only. They don't call `setLanguage`, since `''` sends the device language and would overwrite the user's backend value.
- User fetch failures go to the on-screen log (`log.error`) with the lookup (`external_id <id>` or `onesignal_id <id>`) and the status or error; the bearer JWT is never logged
- The JWT UI (Login dialog's JWT field, Update User JWT) always shows; this demo has no `SHOW_JWT` flag. Login With Profile isn't available yet.

### Push Section

- Rows: Push ID, Status, Opted In toggle.
- Status (test id `push_subscription_status`) is read-only: "Subscribed" when opted in AND notification permission is granted AND a push token is present, otherwise "Unsubscribed". It is derived from hook state updated by the push subscription `change` and `permissionChange` listeners.
- Opted In toggle keeps test id `push_enabled_toggle` and is disabled until permission is granted.

### Loading state

- No full-screen overlay. List sections (Aliases, Emails, SMS, Tags) render an inline `IonSpinner` in the empty-state slot when `isLoading` is true (`ListWidgets.tsx` → `LoadingState`).

### Toast Messages

- Single `ToastProvider` (`src/components/ToastProvider.tsx`) wraps `<App/>` in `App.tsx` and owns the Ionic `<IonToast>` state.
- The provider exports a `useSnackbar()` hook returning `(message: string) => void`. Section components call `const showSnackbar = useSnackbar()` at the top of the component body and invoke it from action handlers for the allowed actions (Outcomes, Custom Events, Location check).
- Replace-on-show: the provider clears its `toast` React state, then re-sets it via `queueMicrotask(() => setToast({ id, message }))` so `<IonToast>` remounts with a fresh key, restarting its timer.
- Duration is the module-level constant `TOAST_DURATION_MS = 3000` in `ToastProvider.tsx`, passed as `<IonToast duration={TOAST_DURATION_MS} />`.
- SDK state is exposed via the `useOneSignal` hook, not a context provider. Toast lives in a separate `ToastProvider`.

### Secondary Screen

- `App.tsx` switches between the two screens with a `useState` flag; there is no router. Opening it unmounts `HomeScreen`, and `useOneSignal` with it.
- Uses an `IonButton` with the `arrow-back` icon for back navigation

### Modals/Dialogs

- `HomeScreen` owns layout + `TooltipModal` only. Tooltip visibility is a single local `tooltipOpen` boolean; action dialog state never lives here or in the SDK hook.
- Sections render modals as children inside `SectionCard` (siblings of the section's buttons), with one local `useState` boolean per dialog (`open`, `addOpen`, `removeOpen`, ...). Section button click sets the flag; modal `onSubmit` calls the SDK callback from props, then closes the modal and (where applicable) calls `showSnackbar`.
- Custom `ModalShell` (`src/components/modals/ModalShell.tsx`) using a CSS backdrop + card pattern; the demo does NOT use `<IonModal>`. Shared modals in `src/components/modals/` (`SingleInputModal`, `PairInputModal`, `MultiPairInputModal`, `MultiSelectRemoveModal`, `OutcomeModal`, `TrackEventModal`, `CustomNotificationModal`, `TooltipModal`, `UserJwtModal`).
- Login and Update User JWT both use `UserJwtModal` (External User Id plus a multi-line JWT field) inline in `UserSection.tsx`.
- JSON parsing via `JSON.parse` returns `Record<string, unknown>` for Custom Events.
- Do not centralize action dialogs in a `DialogState` union on `HomeScreen` and do not lift dialog visibility into the SDK hook.

### Accessibility (Appium)

- Use `data-testid` attribute for stable test selectors

### Logging

- SDK listener events go through `log()` in `services/LogService.ts`, which feeds the Log View (shared guide Prompt 2.0). Other logs use `console.log` / `console.error`.

### Android back-button handler

- `App.tsx` exits the app on Android back button when at the root route via `@capacitor/app`.

---

## Theme

Define shared design tokens as CSS custom properties on `:root` in `theme/variables.css`, and component styles in `pages/HomeScreen.css`. Do not use a `tokens.ts` file. Avoid inline `style` attributes in TSX, use CSS classes instead.

The font is Google Sans Flex: static Regular, Medium, SemiBold and Bold files in `src/assets/fonts` (license in `src/assets/licenses`), declared with `@font-face` in `theme/variables.css` and set as `--ion-font-family`. Bundling keeps the demo working offline.

---

## Safe Area Insets

When using `IonContent fullscreen`, apply safe-area padding for custom headers/footers:

```css
.brand-header {
  padding-top: var(--ion-safe-area-top);
}
.content {
  padding-bottom: calc(16px + var(--ion-safe-area-bottom));
}
```

Coordinate fixed/sticky bars with a shared header height variable:

```css
.demo-app {
  --demo-header-height: calc(48px + var(--ion-safe-area-top));
}
.brand-header {
  position: sticky;
  top: 0;
  z-index: 30;
  min-height: var(--demo-header-height);
}
```

Include `viewport-fit=cover` in `index.html` viewport meta tag.

---

## Platform Config

### iOS

- `Info.plist`: `UIBackgroundModes` with `remote-notification`

### Android

- Manifest includes `INTERNET` permission

### iOS app extensions

- Notification Service Extension under `ios/App/OneSignalNotificationServiceExtension/`
- Widget Extension (Live Activities + home-screen widget) under `ios/App/OneSignalWidget/`

### Live Activities (iOS only)

- `LiveActivitySection` is rendered only when `Capacitor.getPlatform() === 'ios'`.
- Init wires `OneSignal.LiveActivities.setupDefault({ enablePushToStart, enablePushToUpdate })`; section calls `OneSignal.LiveActivities.startDefault(activityId, attributes, content)`.
- Update/end go through `OneSignalApiService.updateLiveActivity(activityId, 'update' | 'end', eventUpdates)` against `https://api.onesignal.com/apps/{appId}/live_activities/{activityId}/notifications`, authorized with the `VITE_ONESIGNAL_API_KEY` REST key.

---

## Key Files Structure

```
examples/demo/
├── index.html
├── package.json
├── capacitor.config.ts
├── vite.config.ts
├── android/
├── ios/
│   └── App/
│       ├── App/
│       ├── OneSignalNotificationServiceExtension/
│       └── OneSignalWidget/
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── config.ts
    ├── hooks/
    │   └── useOneSignal.ts
    ├── services/
    │   ├── OneSignalApiService.ts
    │   ├── Clipboard.ts
    │   ├── PreferencesService.ts
    │   └── TooltipHelper.ts
    ├── models/
    │   ├── NotificationType.ts
    │   └── UserData.ts
    ├── components/
    │   ├── SectionCard.tsx
    │   ├── ToggleRow.tsx
    │   ├── ActionButton.tsx
    │   ├── Icon.tsx
    │   ├── CardKvRow.tsx
    │   ├── ListWidgets.tsx
    │   ├── ToastProvider.tsx
    │   ├── modals/
    │   │   ├── ModalShell.tsx
    │   │   ├── SingleInputModal.tsx
    │   │   ├── PairInputModal.tsx
    │   │   ├── MultiPairInputModal.tsx
    │   │   ├── MultiSelectRemoveModal.tsx
    │   │   ├── OutcomeModal.tsx
    │   │   ├── TrackEventModal.tsx
    │   │   ├── CustomNotificationModal.tsx
    │   │   ├── TooltipModal.tsx
    │   │   └── UserJwtModal.tsx
    │   └── sections/
    │       ├── AppSection.tsx
    │       ├── UserSection.tsx
    │       ├── PushSection.tsx
    │       ├── SendPushSection.tsx
    │       ├── InAppSection.tsx
    │       ├── SendIamSection.tsx
    │       ├── AliasesSection.tsx
    │       ├── EmailsSection.tsx
    │       ├── SmsSection.tsx
    │       ├── TagsSection.tsx
    │       ├── OutcomesSection.tsx
    │       ├── TriggersSection.tsx
    │       ├── CustomEventsSection.tsx
    │       ├── LocationSection.tsx
    │       └── LiveActivitySection.tsx
    ├── pages/
    │   ├── HomeScreen.tsx
    │   ├── HomeScreen.css
    │   └── Secondary.tsx
    ├── theme/
    │   └── variables.css
    └── assets/
        ├── fonts/
        ├── licenses/
        └── onesignal_logo.svg
```

---

## Ionic + Capacitor Best Practices

- Module-scoped `useOneSignal()` hook owns shared SDK state (no repository, no Context+reducer)
- Reusable components/modals
- Strict TypeScript typing
- Non-blocking startup and tooltip loading
- Appium-ready selectors via `data-testid`
- Safe-area aware layout with `IonContent fullscreen`
- SDK init gated on Cordova `deviceready`, not `Capacitor.isNativePlatform()`
