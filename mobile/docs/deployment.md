# Store Submission Guide

## Prerequisites

Before submitting to app stores, ensure you have:

- Paid Apple Developer Account ($99/year)
- Google Play Developer Account ($25 one-time)
- AdMob account (for monetization)
- Stripe account (for web payment parity)
- Production backend deployed and accessible via HTTPS

---

## iOS App Store

### 1. Certificates & Provisioning

- Create App ID in Apple Developer Portal with bundle ID `com.qempire.fundingpilot`
- Enable capabilities: Push Notifications, In-App Purchase
- Generate Distribution certificate and Provisioning Profile

### 2. App Store Connect

- Create new app with bundle ID `com.qempire.fundingpilot`
- Fill metadata: name, subtitle, description, keywords, support URL, marketing URL
- Upload screenshots (iPhone + iPad required for tablet support)
- Set pricing: Free with In-App Purchases

### 3. In-App Purchase Setup (App Store Connect)

1. Go to Features → In-App Purchases
2. Add two **Auto-Renewable Subscriptions**:
   - **Pro** ($29.99/month)
     - Product ID: `com.qempire.fundingpilot.pro`
     - Subscription Group: `fundingpilot_tiers`
   - **Enterprise** ($99.99/month)
     - Product ID: `com.qempire.fundingpilot.enterprise`
     - Same subscription group
3. Add localized descriptions and review screenshots
4. Submit for review

### 4. AdMob Setup (iOS)

1. Add app in AdMob console with iOS bundle ID
2. Replace test IDs in `app.json` with production IDs:
   ```json
   {
     "androidAppId": "ca-app-pub-XXXXXXXX~XXXXXXXX",
     "iosAppId": "ca-app-pub-XXXXXXXX~XXXXXXXX"
   }
   ```
3. Add banner unit IDs in `App.tsx`
4. Add `NSUserTrackingUsageDescription` to `app.json` infoPlist for iOS 14.5+ ATT

### 5. Build & Submit

```bash
cd mobile
# Build production IPA
pnpm build:prod

# Or submit directly
pnpm submit:ios
```

---

## Google Play Store

### 1. Play Console Setup

- Create app with package name `com.qempire.fundingpilot`
- Fill store listing: title, short description, full description, screenshots, feature graphic
- Set category: Finance / Business
- Content rating questionnaire

### 2. In-App Products Setup (Play Console)

1. Go to Monetization → Products → Subscriptions
2. Create two subscriptions:
   - **Pro** ($29.99/month)
     - SKU: `com.qempire.fundingpilot.pro`
   - **Enterprise** ($99.99/month)
     - SKU: `com.qempire.fundingpilot.enterprise`
3. Add localized titles and descriptions
4. Set base plans and offers

### 3. AdMob Setup (Android)

1. Add app in AdMob console with Android package name
2. Link to Google Play store listing
3. Replace test IDs in `app.json` and `App.tsx` with production IDs
4. Add `com.google.android.gms.ads.APPLICATION_ID` meta-data in AndroidManifest via plugin config

### 4. Build & Submit

```bash
cd mobile
# Build production AAB
pnpm build:prod

# Or submit directly
pnpm submit:android
```

---

## EAS Build Configuration

Ensure `eas.json` is configured:

```json
{
  "build": {
    "production": {
      "distribution": "store",
      "autoIncrement": true
    }
  }
}
```

For the first submission, you may need manual version codes. After that, `autoIncrement` handles it.

---

## WebView Production URL

Update `App.tsx` if your production URL changes:

```typescript
const WEB_APP_URL = __DEV__
  ? 'http://localhost:5173'
  : 'https://your-production-domain.com';
```

The web app MUST be served over HTTPS in production (iOS ATS requirement).

---

## Post-Submission Checklist

- [ ] App Store: In-App Purchases approved and live
- [ ] Play Store: Subscriptions active and priced correctly
- [ ] AdMob: Production ad units serving (not test ads)
- [ ] Backend: Push notification certificates uploaded (APNs + FCM)
- [ ] Deep links: `qempire-funding://` scheme verified on both platforms
- [ ] Privacy policy URL added to both stores
- [ ] Terms of service URL added to both stores
- [ ] App rejection risks addressed (WebView wrapper policy compliance)

### WebView Wrapper Compliance

Both Apple and Google have policies regarding "shell apps" that wrap websites:

- **Apple App Store Review Guideline 4.2**: Apps must offer native functionality beyond just displaying a web page
- **Google Play**: Similar policy against "web wrapper" apps with no added value

This wrapper addresses these requirements by providing:
- Native push notifications
- In-app purchase flow (native subscription screen)
- AdMob integration (native banner ads)
- Deep linking support
- Native bridge for web-to-native communication

Ensure these features are prominently mentioned in your app submission notes.

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| IAP not working | Verify products are approved in store console. Test only on physical devices. |
| Push notifications not received | Check APNs/FCM certificates. Verify Expo project ID in `app.json`. |
| AdMob ads not showing | Replace test IDs with production IDs. Verify AdMob app linked to store. |
| WebView blank screen | Ensure HTTPS URL. Check CORS headers on web app. Verify network permissions. |
| EAS build fails | Run `eas build --profile production --local` to see full error logs. |

---

## Useful Resources

- [Expo App Store Submission](https://docs.expo.dev/submit/introduction/)
- [Apple App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [Google Play Developer Policy](https://support.google.com/googleplay/android-developer/topic/9858052)
- [react-native-iap Troubleshooting](https://github.com/dooboolab/react-native-iap/blob/main/docs/docs/troubleshooting.md)
- [Expo Notifications Setup](https://docs.expo.dev/versions/latest/sdk/notifications/)
