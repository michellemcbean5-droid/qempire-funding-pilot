# Q-Empire FundingPilot — Mobile Wrapper

React Native / Expo mobile wrapper for the Q-Empire FundingPilot web app. Provides a native WebView shell with deep linking, push notifications, in-app subscriptions, and AdMob banner ads.

---

## Prerequisites

- Node.js 20+ (LTS recommended)
- pnpm 10.4.1+
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- [EAS CLI](https://docs.expo.dev/build/setup/) for cloud builds
- iOS: macOS with Xcode 15+ (for local iOS builds)
- Android: Android Studio with SDK 34+ (for local Android builds)

---

## Quick Start

### 1. Install dependencies

```bash
cd mobile
pnpm install
```

### 2. Start the development server

```bash
# Expo Go (limited — no IAP or AdMob)
pnpm start

# Development build (full native features)
pnpm build:dev
# Then install the build on your device and run:
pnpm start --dev-client
```

### 3. Run on simulator / device

```bash
# iOS (requires macOS + Xcode)
pnpm ios

# Android
pnpm android
```

---

## Project Structure

```
mobile/
├── App.tsx                    # Main entry — WebView + native bridges
├── app.json                   # Expo configuration, bundle IDs, plugins
├── eas.json                   # EAS Build profiles (dev / preview / prod)
├── package.json               # Mobile-only dependencies
├── components/
│   └── AdBanner.tsx           # AdMob banner component
├── hooks/
│   ├── useNotifications.ts    # Push notification setup & scheduling
│   └── useIAP.ts              # In-app purchase helpers (react-native-iap)
├── screens/
│   └── SubscriptionScreen.tsx # Native subscription tier picker
├── store/
│   └── subscriptionStore.ts   # Zustand store for subscription state
├── docs/
│   └── deployment.md          # Store submission guide
└── assets/                    # App icons, splash, adaptive icons
```

---

## Available Scripts

| Script | Description |
|--------|-------------|
| `pnpm start` | Start Expo development server |
| `pnpm android` | Run on Android (requires local build or dev client) |
| `pnpm ios` | Run on iOS (requires macOS + Xcode) |
| `pnpm web` | Run in web browser (limited support) |
| `pnpm build:dev` | Build development client via EAS |
| `pnpm build:preview` | Build preview (internal distribution) |
| `pnpm build:prod` | Build production (store submission) |
| `pnpm submit:ios` | Submit iOS build to App Store |
| `pnpm submit:android` | Submit Android build to Play Store |

---

## Native Features

### Deep Linking
- Scheme: `qempire-funding://`
- Example: `qempire-funding://dashboard` opens the app and navigates to `/dashboard`
- Configured in `app.json` and handled in `App.tsx`

### Push Notifications
- Uses `expo-notifications` for local and remote push
- Requests permissions on first launch
- Handles notification taps to navigate WebView to specific URLs
- Web app can schedule notifications via `window.__NATIVE_BRIDGE__.scheduleNotification(...)`

### In-App Purchases
- Uses `react-native-iap` for subscription purchases
- **Requires a development build** — does not work in Expo Go
- Product SKUs:
  - `com.qempire.fundingpilot.pro` — Pro tier ($29/mo)
  - `com.qempire.fundingpilot.enterprise` — Enterprise tier ($99/mo)
- Configure products in App Store Connect and Google Play Console before testing

### AdMob Banner Ads
- Uses `react-native-google-mobile-ads`
- Shows banner ads only on **Free** tier
- Test IDs are configured by default — replace with production IDs in `app.json` before release

### WebView Bridge
The WebView injects a `window.__NATIVE_BRIDGE__` object that the web app can use:

```javascript
// From the web app
window.__NATIVE_BRIDGE__.requestSubscription();        // Opens native subscription screen
window.__NATIVE_BRIDGE__.scheduleNotification(title, body, data, delaySeconds);
window.__NATIVE_BRIDGE__.getTier().then(tier => console.log(tier)); // 'free' | 'pro' | 'enterprise'
```

---

## Environment Variables

Create a `mobile/.env` file (do not commit):

```
EXPO_PUBLIC_WEB_APP_URL=https://your-production-url.com
```

By default, `App.tsx` loads:
- `http://localhost:5173` in `__DEV__` mode
- `https://qempire-funding-pilot.vercel.app` in production

---

## Important Notes

1. **Expo Go vs. Development Build**
   - Expo Go does NOT support `react-native-iap` or `react-native-google-mobile-ads`
   - Use `pnpm build:dev` to create a development build with all native modules

2. **In-App Purchase Setup**
   - iOS: Create subscriptions in App Store Connect → Agreements, Tax, and Banking
   - Android: Create subscriptions in Google Play Console → Monetization setup
   - Both require a paid developer account

3. **AdMob Setup**
   - Replace test IDs in `app.json` with production AdMob App IDs
   - Add `NSUserTrackingUsageDescription` to iOS InfoPlist for iOS 14.5+ ATT
   - Configure `admob_app_id` in AndroidManifest via plugin config

---

## License

MIT © Q-Empire Automation Division
