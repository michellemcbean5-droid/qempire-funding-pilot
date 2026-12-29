# Q-Empire FundingPilot — Improvement Pass (Dec 29, 2026)

Repo: michellemcbean5-droid/qempire-funding-pilot
Scope: the `mobile/` Expo app (the Google Play candidate). The root web SaaS
(React/Vite/Express/tRPC, pnpm monorepo) was not processed in this pass.

## What the app is

Fullstack funding SaaS monorepo. The Play-publishable piece is `mobile/`:
Expo SDK 52 / React Native 0.76, 13 screens, Zustand+MMKV stores, Jest tests.
- Android package: `com.qempire.fundingpilot`, version 2.0.0 (versionCode 2)
- iOS bundle id: `com.qempire.fundingpilot`
- eas.json present; deep-link scheme `qempire-funding://`
- Play-publishable: YES (structure/config ready; still needs her Expo
  sign-in for EAS project linking — `extra.eas.projectId` is a placeholder
  string, not a UUID — plus real AdMob IDs: app.json still carries Google's
  sample ca-app-pub-3940256099942544 IDs, and Play Billing/IAP wiring is
  stubbed in code, same caveats as the sibling apps)

## Baseline vs final (mobile/)

| Check | Baseline (as cloned) | Final |
|---|---|---|
| `npm install` | FAILED — `@types/react-native@~0.76.0` does not exist on npm | Succeeds |
| `tsc --noEmit` | Could not run (install broken); after install repair only: **50 errors** | **0 errors** |
| Jest | 14/14 suites failed to run (missing babel-plugin-module-resolver), **0 tests executed** | **15/15 suites, 126/126 tests pass** |

Environment note: npm in this VM incompletely extracted three packages
(typescript, react-native, date-fns, @react-native/debugger-frontend);
they were restored from their official npm tarballs at the lockfile
versions. Not a repo defect.

## Improvements (53)

### Install / build unblocking
1. Removed nonexistent `@types/react-native@~0.76.0` devDependency (RN 0.76 ships its own types) — `npm install` works again.
2. tsconfig: removed `"react-native"` from `types` (was pointing at the deleted @types package).
3. Added missing runtime dependency `@react-native-community/netinfo` — `useNetwork` (used by aiService) imported it; the app would crash at runtime.
4. Added missing devDependency `babel-plugin-module-resolver@^5.0.3` — babel.config.js referenced it; every Jest suite failed to start without it.

### Broken imports / navigation
5. Fixed broken import paths in 13 test files (`../src/...` → `../...`; tests live in `src/__tests__`).
6. Fixed AppNavigator imports (`./screens/…`, `./store/…` → `../screens/…`, `../store/…`).
7. App.tsx: strongly-typed deep-link config (`LinkingOptions<RootStackParamList>` + `MainTabParamList`/`RootStackParamList`).
8. App.tsx: corrected the deep-link map — it pointed at nonexistent `Analytics`/`Settings` tabs; now maps the real `More` tab plus the `Analytics` and `WebView` stack routes.
9. AppNavigator.tsx: strongly-typed deep-link config with its own param lists.

### Runtime bug fixes
10. useHaptics: removed bogus `import { Haptics } from 'react-native'` (no such export; would throw at runtime).
11. useNotifications: SDK 52 typed time-interval trigger (`SchedulableTriggerInputTypes.TIME_INTERVAL`) — delayed local notifications were malformed.
12. useIAP: type-safe price/currency access across the Android/iOS `Subscription` union.
13. StripePaymentSheet: removed nonexistent `useStripe().loading` (button disabled/loading state never worked).
14. PortfolioScreen: removed impossible `opp.status === 'under_review'` comparisons (that's an Application status, not an Opportunity status) in the Applied filter and stats.
15. notificationStore: `addNotification` no longer increments the unread counter for already-read notifications.
16. Fixed `new Promise(resolve => setTimeout(resolve, …))` typing/runtime pattern in 7 places across 6 files (subscriptionStore, revenueCatService ×2, AIScreen, HomeScreen, InsightsScreen, FundingDetailScreen).

### 10-API AI layer (new: `mobile/src/services/aiProviders.ts`)
17. Provider integration: OpenAI (OpenAI-compatible adapter).
18. Provider integration: Anthropic Claude (Messages API adapter).
19. Provider integration: Google Gemini (generateContent adapter).
20. Provider integration: Mistral (OpenAI-compatible adapter).
21. Provider integration: Groq (OpenAI-compatible adapter).
22. Provider integration: DeepSeek (OpenAI-compatible adapter).
23. Provider integration: Cohere (v2 chat adapter).
24. Provider integration: Hugging Face (inference adapter, folds in the existing EXPO_PUBLIC_HF_API_KEY).
25. Provider integration: Stability AI (image generation via `generateImage()`).
26. Provider integration: Replicate (predictions API adapter).
27. Registry core: keys read ONLY from `EXPO_PUBLIC_*_API_KEY` env vars (never hardcoded), priority-order fallback chain, per-request timeout/abort, blank-key treated as unconfigured.
28. aiService: new shared `generateTextWithProviders()` — provider chain → direct HuggingFace → null (local fallback).
29. Funding-match generation wired through the provider layer.
30. Application-draft generation wired through the provider layer.
31. Email sequences now actually use the AI-generated opener (the old code called the API and discarded the result).
32. Market analysis wired through the provider layer.
33. mobile/.env.example: documented all 10 provider key placeholders.
34. New test suite `aiProviders.test.ts` (13 tests): registry completeness/uniqueness, no hardcoded key material, empty/blank-env behavior, null-fallback contract, OpenAI/Anthropic/Gemini/Cohere response parsing, provider fall-through on failure.
35. mobile/README.md: documented the multi-provider AI layer.

### AI quality fixes (local fallback)
36. `localAI.analyzeFundingMatch` is now deterministic — it previously returned a `Math.random()` score (60–100) on every call; scoring now derives from industry overlap, revenue presence, amount-vs-revenue fit, location, and stage, clamped to 40–98.
37. `localAI.analyzeSentiment` score clamped to [0, 1] (formula previously exceeded 1.0).
38. `localAI.classifyFundingType` recognizes the `nonprofit` spelling in addition to `non-profit`.

### Store robustness / performance
39. fundingStore.addOpportunities dedupes by id (refetch/remount previously appended duplicates).
40. fundingStore.saveOpportunity guards against duplicate saved ids.
41. aiStore chat history capped at the most recent 100 messages (persisted state previously grew unbounded).
42. aiStore insights capped at 200 entries.

### Accessibility
43. Button: added `testID` support (its own test required it).
44. Button: `accessibilityRole="button"`, label/hint props, `accessibilityState` (disabled/busy).
45. Button: new `premium` variant (SubscriptionScreen already used `variant="premium"`, which didn't exist).
46. Input: screen-reader label defaults to the visible label; `aria-invalid` set when an error is present.
47. Input: error text uses `accessibilityLiveRegion="polite"` so errors are announced.
48. SearchInput: clear button gets `accessibilityLabel="Clear search"`, button role, and a 10pt hit slop.
49. EmptyState: both action buttons get `accessibilityRole="button"` + labels.
50. EmptyState: action buttons meet the 44pt minimum touch target (minHeight 44).

### Test infrastructure
51. jest.setup.js: added a `@expo/vector-icons` mock — the real package pulls expo-asset/expo-font native modules that crash under Jest (Button/Badge/ErrorBoundary suites could not run).
52. Jest `transformIgnorePatterns` now covers all `expo-*` packages (expo-font ships ESM and was excluded from transforms).
53. All pre-existing type errors in screens/hooks/services resolved (AppNavigator, useIAP, useNetwork implicit-any, revenueCatService/notificationStore test implicit-any via corrected imports) — tsc strict is fully green.

## Changed files (mobile/)

- package.json (deps + jest transformIgnorePatterns), tsconfig.json
- App.tsx, src/navigation/AppNavigator.tsx
- src/services/aiProviders.ts (NEW), src/services/aiService.ts, src/services/revenueCatService.ts
- src/store/subscriptionStore.ts, src/store/notificationStore.ts, src/store/fundingStore.ts, src/store/aiStore.ts
- src/hooks/useHaptics.ts, src/hooks/useNotifications.ts, src/hooks/useIAP.ts
- src/components/Button.tsx, src/components/Input.tsx, src/components/EmptyState.tsx, src/components/payment/StripePaymentSheet.tsx
- src/screens/PortfolioScreen.tsx, src/screens/AIScreen.tsx, src/screens/HomeScreen.tsx, src/screens/InsightsScreen.tsx, src/screens/FundingDetailScreen.tsx
- src/__tests__/aiProviders.test.ts (NEW) + import-path fixes in 13 existing test files
- jest.setup.js, .env.example, README.md

## Not done / still gated (honest)

- Root web SaaS (client/server, pnpm workspace) was not installed, typechecked, or improved in this pass — mobile was prioritized as the Play candidate.
- No EAS build attempted: needs Michelle's Expo sign-in; `extra.eas.projectId` is a placeholder string, not a UUID.
- AdMob IDs in app.json are Google's public sample IDs; real IDs are hers to supply.
- Nothing was pushed to GitHub (per instructions); the patch is saved alongside this file.
