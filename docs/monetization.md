# Monetization Guide

## Q-Empire FundingPilot — Tier System & Pricing

---

## Tier Overview

| Tier | Price | Target Audience | Key Value Proposition |
|------|-------|-----------------|----------------------|
| **Free** | $0/month | Casual users, testing | Basic discovery with ads |
| **Basic** | $9.99/month | Serious solopreneurs | AI drafts + no ads |
| **Pro** | $29.99/month | Growth-stage startups | Full automation + AI |
| **Elite** | $99.99/month | Agencies, teams, enterprises | White-label + API + team seats |

---

## Tier Details

### Tier 1: Free (Ad-Supported)
**Price**: $0/month
**Revenue Model**: AdMob banner ads + interstitials

**Features**:
- 5 funding searches per month
- Basic application templates
- Community support
- Ad-supported experience
- Basic AI assistant (10 generations/day)
- 3 document uploads
- 5 outreach emails
- Push notifications
- Offline support

**Limitations**:
- Banner ads on all screens
- No AI application generation
- No bulk submission
- No email automation
- No market analysis
- No API access

**Upgrade Triggers**:
- After 3rd search: "You've used 3/5 searches. Upgrade for unlimited."
- After viewing AI feature: "Upgrade to unlock AI-powered drafts."
- After saving 2 opportunities: "Upgrade to apply to unlimited opportunities."

---

### Tier 2: Basic ($9.99/month)
**Price**: $9.99/month or $95.99/year (Save 20%)
**Target**: Solopreneurs, small business owners

**Features** (everything in Free +):
- 50 funding searches per month
- AI application drafts (100/day)
- Email outreach templates
- Priority support (24h response)
- No ads
- 20 document uploads
- 50 outreach emails
- 100 API calls/month

**Upgrade Triggers**:
- After 40th search: "You're approaching your search limit."
- When trying bulk submission: "Upgrade to Pro for bulk operations."
- When requesting market analysis: "Upgrade to Pro for AI market insights."

---

### Tier 3: Pro ($29.99/month)
**Price**: $29.99/month or $269.99/year (Save 25%)
**Target**: Growth-stage startups, funded companies

**Features** (everything in Basic +):
- Unlimited funding searches
- AI-powered application generation (1000/day)
- Bulk submission engine
- Automated email outreach sequences
- Priority support with 24h response
- Market analysis reports
- Deadline reminders
- 100 document uploads
- 500 outreach emails
- 1000 API calls/month
- Analytics dashboard

**Upgrade Triggers**:
- When adding team members: "Upgrade to Elite for team collaboration."
- When requesting API access: "Upgrade to Elite for unlimited API calls."
- When requesting white-label: "Upgrade to Elite for white-label options."

---

### Tier 4: Elite ($99.99/month)
**Price**: $99.99/month or $839.99/year (Save 30%)
**Target**: Agencies, consultancies, enterprise teams

**Features** (everything in Pro +):
- Multi-user team seats (up to 10)
- Custom AI model training
- White-label options
- Dedicated account manager
- API access (unlimited calls)
- SLA guarantee (99.9% uptime)
- Advanced analytics dashboard
- Custom integrations
- Quarterly strategy reviews
- Unlimited document storage
- Unlimited outreach emails
- Priority feature requests

---

## Promo Code System

### Available Codes

| Code | Tier | Discount | Duration | Status |
|------|------|----------|----------|--------|
| `FUNDING50` | Pro | 50% off | 30 days | Active |
| `STARTUP2024` | Basic | 100% free | 14 days | Active |
| `ELITEACCESS` | Elite | 25% off | 30 days | Active |
| `QEMPIREPRO` | Pro | 30% off | 30 days | Active |

### How to Redeem
1. Go to Settings → Subscription → Promo Code tab
2. Enter code (case-insensitive)
3. Tap "Apply Code"
4. Tier upgrades immediately

### Promo Code Rules
- Each code can only be used once per account
- Codes expire after duration ends
- Cannot stack multiple codes
- Codes are stored in `subscriptionStore.promoCodes`

---

## Master Access Code System

### Purpose
Allows the owner (you) to unlock Elite tier without purchasing.

### Master Code
```
QEMP1R3-MAST3R-2024-EL1T3
```

### How to Use
1. Go to Settings → Subscription → Master Code tab
2. Enter the master code
3. Tap "Verify Master Code"
4. Elite tier unlocks permanently

### Security
- Master code is hardcoded in `subscriptionStore.ts` (not in env vars for offline capability)
- In production, consider moving to server-side validation
- Master code verification sets `masterCodeVerified: true` in store

---

## Referral System

### How It Works
1. User gets unique referral code (e.g., `REF-A1B2C3`)
2. Shares with friends via in-app share sheet
3. Friend signs up with referral code
4. Both get 1 free month of Pro

### Rewards
- **Referrer**: 1 free month of Pro per successful referral
- **Referred**: 50% off first month

### Tracking
- Referral count in `subscriptionStore.referralInfo`
- Rewards earned tracked automatically
- Share via native share sheet (`react-native-share`)

---

## RevenueCat Configuration

### Setup Steps
1. Sign up at [revenuecat.com](https://revenuecat.com)
2. Create app for iOS and Android
3. Add API keys:
   - iOS: `appl_...`
   - Android: `goog_...`
4. Create offerings matching our SKUs
5. Configure products in:
   - App Store Connect (iOS)
   - Google Play Console (Android)
6. Test with sandbox accounts

### RevenueCat SDK Methods
- `Purchases.configure({ apiKey })` — Initialize
- `Purchases.getOfferings()` — Fetch available plans
- `Purchases.purchasePackage(package)` — Initiate purchase
- `Purchases.restorePurchases()` — Restore previous purchases
- `Purchases.getCustomerInfo()` — Get subscription status

---

## AdMob Configuration

### Ad Types Implemented
| Type | Placement | When Shown |
|------|-----------|------------|
| Banner | Bottom of Home screen | Free tier only |
| Interstitial | Between screen transitions | Free tier, every 5th navigation |
| Rewarded | "Watch ad for +5 searches" | Free tier, when limit reached |

### Production Setup
1. Create AdMob account
2. Add app and get production App IDs
3. Replace test IDs in `app.json`:
   ```json
   {
     "androidAppId": "ca-app-pub-YOUR_ID~YOUR_APP_ID",
     "iosAppId": "ca-app-pub-YOUR_ID~YOUR_APP_ID"
   }
   ```
4. Add `NSUserTrackingUsageDescription` for iOS 14.5+ ATT

---

## Analytics Tracking (Open Source)

### PostHog Integration (Optional)
```
EXPO_PUBLIC_POSTHOG_API_KEY=phc_...
```

### Plausible Integration (Optional)
```
EXPO_PUBLIC_PLAUSIBLE_DOMAIN=qempire.com
```

### Local Analytics (Default)
- All events stored locally in MMKV
- No third-party tracking by default
- Privacy-first approach
- Optional export to external analytics (Elite tier)

---

## Pricing Strategy Notes

### Why 4 Tiers?
- **Free**: Viral growth via ads + word-of-mouth
- **Basic**: Low-friction entry point ($9.99 is less than lunch)
- **Pro**: Sweet spot for serious users ($29.99 = 1 hour of consultant time)
- **Elite**: Enterprise margin ($99.99 × 10 seats = $999/month)

### Conversion Funnel Targets
| Step | Target Conversion |
|------|-------------------|
| Download → Sign up | 40% |
| Sign up → First search | 70% |
| First search → Save opportunity | 30% |
| Save → Apply | 20% |
| Apply → Upgrade to paid | 15% |
| Basic → Pro upgrade | 25% |
| Pro → Elite upgrade | 10% |

### Annual Discount Strategy
- Basic: 20% off (incentivizes commitment)
- Pro: 25% off (sweet spot for ROI)
- Elite: 30% off (enterprise prefers annual)

---

*Monetization Guide Version: 2.0.0*
*Last Updated: July 2024*
