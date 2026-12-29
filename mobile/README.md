# Q-Empire FundingPilot — Mobile App

> Full-featured React Native mobile app built with Expo SDK 52. AI-powered funding discovery, application automation, and outreach platform.

---

## Features

### 11 Screens
| Screen | Description | Key Features |
|--------|-------------|--------------|
| **Home** | Funding discovery | Filter by type, AI match scores, save/bookmark, offline support |
| **Funding Detail** | Opportunity details | AI analysis, eligibility, deadline tracking, apply button |
| **Portfolio** | Track applications | Status tracking, deadline reminders, stats dashboard |
| **AI Assistant** | Conversational AI | Quick actions, suggested questions, quota tracking |
| **Insights** | AI-generated insights | Market analysis, competitor alerts, funding tips |
| **Analytics** | Performance dashboard | Conversion funnel, funding type breakdown, screen views |
| **Notifications** | Inbox + alerts | Filter by type, mark read, delete, push notification history |
| **Profile** | Business profile | 3-step onboarding, industry/stage selection, revenue/employees |
| **Settings** | App configuration | Appearance, notifications, privacy, data export, about |
| **Subscription** | Monetization hub | 4-tier plans, promo codes, referrals, master codes |
| **Application Editor** | Draft + submit | AI draft generation, word count, save/submit |
| **Web View** | External links | Browser fallback, open in default browser |

### AI Integration (Free APIs)
- **HuggingFace Inference API**: 7 models for summarization, generation, classification, sentiment, NER, Q&A, zero-shot
- **Local AI Fallback**: All features work offline with heuristic implementations
- **AI Features**: Funding match scoring, application drafts, email sequences, sentiment analysis, market analysis, competitor alerts

### Multi-Provider AI Layer (`src/services/aiProviders.ts`)
- **10 providers** behind one config-driven registry: OpenAI, Anthropic Claude, Google Gemini, Mistral, Groq, DeepSeek, Cohere, Hugging Face, Stability AI (image), Replicate
- **Keys from env only**: set any of the `EXPO_PUBLIC_*_API_KEY` variables (see `.env.example`); keys are never hardcoded
- **Priority fallback chain**: text generation (funding match, application drafts, email sequences, market analysis) tries each configured chat provider in order, then the direct HuggingFace call, then the local heuristics — features never hard-fail when a provider is down or unconfigured

### Monetization (4 Tiers)
| Tier | Price | Features |
|------|-------|----------|
| **Free** | $0/mo | 5 searches, basic AI, ads |
| **Basic** | $9.99/mo | 50 searches, AI drafts, no ads |
| **Pro** | $29.99/mo | Unlimited, bulk submit, market analysis |
| **Elite** | $99.99/mo | Team seats, API, white-label, dedicated support |

- **Promo Codes**: FUNDING50, STARTUP2024, ELITEACCESS, QEMPIREPRO
- **Referral System**: Share code, earn free Pro months
- **Master Access Code**: QEMP1R3-MAST3R-2024-EL1T3 (unlocks Elite)

### State Management (Zustand + MMKV)
- **7 Persistent Stores**: Auth, Funding, AI, Notifications, Settings, Analytics, Subscription
- **Encrypted Storage**: MMKV with encryption key
- **Offline-First**: All data persists locally, syncs when online

### Navigation
- **Bottom Tabs**: Home, Portfolio, AI, Insights, More (Settings)
- **Stack Navigators**: Each tab has its own stack for detail screens
- **Deep Linking**: `qempire-funding://funding/123`, `qempire-funding://subscription`
- **Universal Links**: `https://qempire.com/funding/123`

### Push Notifications
- **Deadline Reminders**: Auto-scheduled 3 days + 1 day before deadlines
- **Custom Notifications**: Schedule from any screen
- **Tap Navigation**: Tap notification → navigate to relevant screen

### UI/UX
- **Dark Theme**: Consistent `#0f172a` dark theme throughout
- **Skeleton Loaders**: Shimmer animations on all async data
- **Error Boundaries**: Crash recovery with retry + support access
- **Haptic Feedback**: Tactile feedback on all interactions
- **Empty States**: Contextual empty states with actions
- **Feature Gates**: Locked features show upgrade prompts
- **Upgrade Prompts**: Banner, inline, and modal variants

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

### 2. Configure environment

Create `mobile/.env`:

```
EXPO_PUBLIC_HF_API_KEY=your_huggingface_api_key
EXPO_PUBLIC_WEB_APP_URL=https://your-production-url.com
```

> **Note**: HuggingFace API key is optional — all AI features have local fallbacks that work offline.

### 3. Start development

```bash
# Expo Go (limited — no IAP or AdMob)
pnpm start

# Development build (full native features)
pnpm build:dev
# Then install the build on your device and run:
pnpm start --dev-client
```

### 4. Run on simulator / device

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
├── App.tsx                          # Main entry — NavigationContainer + Stack
├── app.json                         # Expo configuration, bundle IDs, plugins
├── eas.json                         # EAS Build profiles (dev / preview / prod)
├── package.json                     # Mobile-only dependencies
├── tsconfig.json                    # TypeScript config with path aliases
├── babel.config.js                  # Babel with module resolver
├── jest.setup.js                    # Jest mocks for all native modules
├── src/
│   ├── navigation/
│   │   └── AppNavigator.tsx         # Tab + Stack navigators, deep linking
│   ├── screens/
│   │   ├── HomeScreen.tsx           # Funding discovery with filters
│   │   ├── FundingDetailScreen.tsx  # Opportunity details + AI analysis
│   │   ├── PortfolioScreen.tsx      # Track saved/applied/funded
│   │   ├── AIScreen.tsx             # Conversational AI assistant
│   │   ├── InsightsScreen.tsx       # AI-generated insights feed
│   │   ├── AnalyticsScreen.tsx      # Performance dashboard
│   │   ├── NotificationsScreen.tsx  # Notification inbox
│   │   ├── ProfileScreen.tsx        # 3-step onboarding + profile
│   │   ├── SettingsScreen.tsx       # App settings + data export
│   │   ├── SubscriptionScreen.tsx   # 4-tier plans + promo/referral
│   │   ├── ApplicationEditorScreen.tsx # Draft + submit applications
│   │   └── WebViewScreen.tsx        # External link browser
│   ├── components/
│   │   ├── AdBanner.tsx             # AdMob banner with error handling
│   │   ├── Badge.tsx                # Status badges + TierBadge
│   │   ├── Button.tsx               # Primary/secondary/outline/ghost/danger
│   │   ├── Card.tsx                 # Reusable card with variants
│   │   ├── EmptyState.tsx           # Contextual empty states
│   │   ├── ErrorBoundary.tsx        # Crash recovery with retry
│   │   ├── FeatureGate.tsx          # Premium feature locking
│   │   ├── Input.tsx                # Text input + search input
│   │   ├── SkeletonLoader.tsx       # Shimmer skeletons (card, list, detail)
│   │   ├── Tabs.tsx                 # Horizontal tab navigation
│   │   └── UpgradePrompt.tsx        # Banner/inline/modal upgrade prompts
│   ├── hooks/
│   │   ├── useAnimations.ts         # Pulse, fade, slide-up animations
│   │   ├── useAppState.ts           # App state (active/background)
│   │   ├── useAsync.ts              # Async operation state management
│   │   ├── useClipboard.ts          # Copy/paste utilities
│   │   ├── useDebounce.ts           # Debounce hook + callback
│   │   ├── useForm.ts               # Form validation + submission
│   │   ├── useHaptics.ts            # Haptic feedback (light/medium/heavy/success/error)
│   │   ├── useIAP.ts                # In-app purchase management
│   │   ├── useNetwork.ts            # Network connectivity monitoring
│   │   ├── useNotifications.ts      # Push notification setup + scheduling
│   │   ├── useShare.ts              # Share sheet + referral sharing
│   │   └── useSkeletonAnimation.ts  # Skeleton shimmer animation
│   ├── store/
│   │   ├── authStore.ts             # Auth state + user profile
│   │   ├── fundingStore.ts          # Opportunities + applications
│   │   ├── aiStore.ts               # AI insights + chat history + quota
│   │   ├── notificationStore.ts     # In-app notifications + push token
│   │   ├── settingsStore.ts         # App settings + onboarding state
│   │   ├── analyticsStore.ts        # Event tracking + session analytics
│   │   └── subscriptionStore.ts     # Tier + promo codes + referrals
│   ├── services/
│   │   ├── aiService.ts             # HuggingFace API + local AI fallback
│   │   └── revenueCatService.ts     # RevenueCat configuration + offerings
│   ├── lib/
│   │   └── storage.ts               # MMKV encrypted storage wrapper
│   └── __tests__/                   # Jest test files
│       ├── subscriptionStore.test.ts
│       ├── authStore.test.ts
│       ├── fundingStore.test.ts
│       ├── aiStore.test.ts
│       ├── notificationStore.test.ts
│       ├── settingsStore.test.ts
│       ├── analyticsStore.test.ts
│       ├── aiService.test.ts
│       ├── revenueCatService.test.ts
│       ├── ErrorBoundary.test.tsx
│       ├── Badge.test.tsx
│       └── Button.test.tsx
└── docs/
    └── deployment.md                # Store submission guide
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
| `pnpm test` | Run Jest tests |
| `pnpm test:watch` | Run Jest in watch mode |
| `pnpm test:coverage` | Run Jest with coverage report |

---

## Native Features

### Deep Linking
- Scheme: `qempire-funding://`
- Example: `qempire-funding://funding/123` opens FundingDetail for ID 123
- Configured in `app.json` and `AppNavigator.tsx`

### Push Notifications
- Uses `expo-notifications` for local and remote push
- Requests permissions on first relevant action
- Handles notification taps to navigate to specific screens
- Auto-schedules deadline reminders (3 days + 1 day before)

### In-App Purchases
- Uses `react-native-iap` for subscription purchases
- **Requires a development build** — does not work in Expo Go
- Product SKUs:
  - `com.qempire.fundingpilot.basic` — Basic tier ($9.99/mo)
  - `com.qempire.fundingpilot.pro` — Pro tier ($29.99/mo)
  - `com.qempire.fundingpilot.elite` — Elite tier ($99.99/mo)
- Configure products in App Store Connect and Google Play Console before testing

### AdMob Ads
- Uses `react-native-google-mobile-ads`
- Shows banner ads only on **Free** tier
- Test IDs are configured by default — replace with production IDs in `app.json` before release

---

## Environment Variables

Create a `mobile/.env` file (do not commit):

```
EXPO_PUBLIC_HF_API_KEY=your_huggingface_api_key
EXPO_PUBLIC_WEB_APP_URL=https://your-production-url.com
```

---

## Testing

```bash
# Run all tests
cd mobile && pnpm test

# Run with coverage
cd mobile && pnpm test:coverage

# Run specific test
cd mobile && pnpm test -- subscriptionStore.test.ts
```

Tests cover:
- All 7 Zustand stores (state, actions, persistence)
- AI service (local fallback + API methods)
- RevenueCat service (offerings + purchases)
- UI components (ErrorBoundary, Badge, Button)
- All native modules mocked in `jest.setup.js`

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

4. **HuggingFace API**
   - Free tier: 10,000 requests/month
   - All features work offline via local AI fallback
   - Sign up at [huggingface.co](https://huggingface.co) to get an API key

---

## License

MIT © Q-Empire Automation Division
