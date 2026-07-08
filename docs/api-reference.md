# API Reference

## Q-Empire FundingPilot Mobile — Integrated APIs

---

## AI APIs (Free Tier)

### HuggingFace Inference API
**Status**: ✅ Integrated with local fallback

| Model | Task | Endpoint | Free Tier Limit |
|-------|------|----------|-----------------|
| `facebook/bart-large-cnn` | Summarization | `https://api-inference.huggingface.co/models/facebook/bart-large-cnn` | 10K requests/month |
| `microsoft/DialoGPT-medium` | Text Generation | `https://api-inference.huggingface.co/models/microsoft/DialoGPT-medium` | 10K requests/month |
| `distilbert-base-uncased-finetuned-sst-2-english` | Classification | `https://api-inference.huggingface.co/models/distilbert-base-uncased-finetuned-sst-2-english` | 10K requests/month |
| `deepset/roberta-base-squad2` | Question Answering | `https://api-inference.huggingface.co/models/deepset/roberta-base-squad2` | 10K requests/month |
| `cardiffnlp/twitter-roberta-base-sentiment-latest` | Sentiment Analysis | `https://api-inference.huggingface.co/models/cardiffnlp/twitter-roberta-base-sentiment-latest` | 10K requests/month |
| `dslim/bert-base-NER` | Named Entity Recognition | `https://api-inference.huggingface.co/models/dslim/bert-base-NER` | 10K requests/month |
| `facebook/bart-large-mnli` | Zero-Shot Classification | `https://api-inference.huggingface.co/models/facebook/bart-large-mnli` | 10K requests/month |

**Authentication**: Bearer token via `EXPO_PUBLIC_HF_API_KEY` environment variable
**Fallback**: All AI features have local heuristic implementations that work offline

### Local AI (Offline)
**Status**: ✅ Always available

- `localAI.analyzeFundingMatch()` — Heuristic scoring based on industry/revenue/stage alignment
- `localAI.generateApplicationDraft()` — Template-based application generation
- `localAI.generateEmailSequence()` — 3-email outreach sequence templates
- `localAI.analyzeSentiment()` — Keyword-based sentiment scoring
- `localAI.classifyFundingType()` — Rule-based funding type classification
- `localAI.extractEntities()` — Regex-based entity extraction

---

## Monetization APIs

### react-native-iap
**Status**: ✅ Integrated
**Package**: `react-native-iap@^12.15.0`

| SKU | Tier | Platform | Price |
|-----|------|----------|-------|
| `com.qempire.fundingpilot.basic` | Basic | iOS/Android | $9.99/month |
| `com.qempire.fundingpilot.pro` | Pro | iOS/Android | $29.99/month |
| `com.qempire.fundingpilot.elite` | Elite | iOS/Android | $99.99/month |

**Methods**:
- `initConnection()` — Initialize IAP connection
- `getProducts({ skus })` — Fetch product details
- `getSubscriptions({ skus })` — Fetch subscription details
- `requestSubscription({ sku })` — Initiate purchase
- `getPurchaseHistory()` — Get past purchases
- `getAvailablePurchases()` — Get active subscriptions
- `purchaseUpdatedListener()` — Listen for purchase updates
- `purchaseErrorListener()` — Listen for purchase errors

### RevenueCat (Configuration)
**Status**: ✅ Configured (requires production setup)
**Package**: `react-native-purchases@^8.0.0`

| Offering | Identifier | Description | Price |
|----------|------------|-------------|-------|
| Basic Monthly | `com.qempire.fundingpilot.basic_monthly` | Basic plan | $9.99 |
| Pro Monthly | `com.qempire.fundingpilot.pro_monthly` | Pro plan | $29.99 |
| Elite Monthly | `com.qempire.fundingpilot.elite_monthly` | Elite plan | $99.99 |
| Basic Annual | `com.qempire.fundingpilot.basic_annual` | Save 20% | $95.99 |
| Pro Annual | `com.qempire.fundingpilot.pro_annual` | Save 25% | $269.99 |
| Elite Annual | `com.qempire.fundingpilot.elite_annual` | Save 30% | $839.99 |

**Setup Required**:
1. Create RevenueCat account at [revenuecat.com](https://revenuecat.com)
2. Add API keys to `app.json`:
   - iOS: `appl_your_revenuecat_api_key`
   - Android: `goog_your_revenuecat_api_key`
3. Configure products in App Store Connect + Google Play Console
4. Link products to RevenueCat offerings

---

## AdMob (Google Mobile Ads)
**Status**: ✅ Integrated with test IDs
**Package**: `react-native-google-mobile-ads@^14.0.0`

### Test IDs (Development)
| Platform | App ID | Banner ID |
|----------|--------|-----------|
| iOS | `ca-app-pub-3940256099942544~1458002511` | `ca-app-pub-3940256099942544/2934735716` |
| Android | `ca-app-pub-3940256099942544~3347511713` | `ca-app-pub-3940256099942544/6300978111` |

### Production Setup
1. Create AdMob account at [admob.google.com](https://admob.google.com)
2. Add app and get production App IDs
3. Replace test IDs in `app.json` with production IDs
4. Add `NSUserTrackingUsageDescription` to iOS InfoPlist for iOS 14.5+ ATT

---

## Push Notifications
**Status**: ✅ Integrated
**Package**: `expo-notifications@~0.29.0`

### API Methods
- `scheduleLocalNotification(title, body, data, delaySeconds)` — Schedule local notification
- `scheduleFundingDeadlineReminder(fundingTitle, deadline, opportunityId)` — Auto-schedule deadline reminders
- `cancelAllNotifications()` — Cancel all scheduled notifications
- `cancelNotification(identifier)` — Cancel specific notification

### Deep Linking from Notifications
Notifications include `data.screen` and `data.opportunityId` for automatic navigation.

---

## Deep Linking
**Status**: ✅ Integrated
**Package**: `expo-linking@~7.0.0`

### URL Schemes
- `qempire-funding://home` → Home tab
- `qempire-funding://funding/:id` → Funding detail
- `qempire-funding://portfolio` → Portfolio tab
- `qempire-funding://notifications` → Notifications screen
- `qempire-funding://subscription` → Subscription screen
- `qempire-funding://apply/:opportunityId` → Application editor

### Universal Links
- `https://qempire.com/funding/:id` → Funding detail (requires domain verification)

---

## Storage APIs
**Status**: ✅ Integrated
**Package**: `react-native-mmkv@^3.2.0`

### Features
- Encrypted local storage with `encryptionKey`
- Zustand persistence middleware
- Stores: auth, funding, AI, notifications, settings, analytics, subscription

---

## Analytics (Open Source)
**Status**: ✅ Integrated (local-first)

### Events Tracked
- `screen_view` — Screen navigation
- `feature_used` — Feature interactions
- `conversion` — Funnel steps (onboarding, firstSearch, firstSave, firstApply, subscription)

### Storage
- Local MMKV storage (privacy-first, no third-party tracking)
- Optional export to PostHog/Plausible via webhook (Elite tier)

---

## Environment Variables

Create `mobile/.env` (never commit):

```
EXPO_PUBLIC_HF_API_KEY=your_huggingface_api_key
EXPO_PUBLIC_WEB_APP_URL=https://your-production-url.com
EXPO_PUBLIC_POSTHOG_API_KEY=optional_posthog_key
EXPO_PUBLIC_PLAUSIBLE_DOMAIN=optional_plausible_domain
```

---

*API Reference Version: 2.0.0*
*Last Updated: July 2024*
