import { Platform } from 'react-native';
import { useSubscriptionStore } from '../store/subscriptionStore';

// RevenueCat configuration (free tier for testing)
const REVENUECAT_API_KEY = Platform.select({
  ios: 'appl_your_revenuecat_api_key',
  android: 'goog_your_revenuecat_api_key',
  default: '',
});

// RevenueCat offerings mapping
const REVENUECAT_OFFERINGS = {
  basic: 'com.qempire.fundingpilot.basic_monthly',
  pro: 'com.qempire.fundingpilot.pro_monthly',
  elite: 'com.qempire.fundingpilot.elite_monthly',
  basic_annual: 'com.qempire.fundingpilot.basic_annual',
  pro_annual: 'com.qempire.fundingpilot.pro_annual',
  elite_annual: 'com.qempire.fundingpilot.elite_annual',
};

interface RevenueCatOffering {
  identifier: string;
  description: string;
  price: number;
  currency: string;
  period: string;
  trialPeriod?: string;
}

interface RevenueCatPackage {
  identifier: string;
  offeringIdentifier: string;
  product: RevenueCatOffering;
}

class RevenueCatService {
  private initialized = false;

  async initialize() {
    if (Platform.OS === 'web') return;
    if (this.initialized) return;
    
    // In production, use react-native-purchases
    // Purchases.configure({ apiKey: REVENUECAT_API_KEY });
    this.initialized = true;
    console.log('RevenueCat initialized');
  }

  async getOfferings(): Promise<RevenueCatPackage[]> {
    // Mock offerings for development
    return [
      {
        identifier: 'basic_monthly',
        offeringIdentifier: 'default',
        product: {
          identifier: REVENUECAT_OFFERINGS.basic,
          description: 'Basic - Monthly',
          price: 9.99,
          currency: 'USD',
          period: 'P1M',
          trialPeriod: 'P7D',
        },
      },
      {
        identifier: 'pro_monthly',
        offeringIdentifier: 'default',
        product: {
          identifier: REVENUECAT_OFFERINGS.pro,
          description: 'Pro - Monthly',
          price: 29.99,
          currency: 'USD',
          period: 'P1M',
          trialPeriod: 'P14D',
        },
      },
      {
        identifier: 'elite_monthly',
        offeringIdentifier: 'default',
        product: {
          identifier: REVENUECAT_OFFERINGS.elite,
          description: 'Elite - Monthly',
          price: 99.99,
          currency: 'USD',
          period: 'P1M',
          trialPeriod: 'P30D',
        },
      },
      {
        identifier: 'basic_annual',
        offeringIdentifier: 'default',
        product: {
          identifier: REVENUECAT_OFFERINGS.basic_annual,
          description: 'Basic - Annual (Save 20%)',
          price: 95.99,
          currency: 'USD',
          period: 'P1Y',
          trialPeriod: 'P7D',
        },
      },
      {
        identifier: 'pro_annual',
        offeringIdentifier: 'default',
        product: {
          identifier: REVENUECAT_OFFERINGS.pro_annual,
          description: 'Pro - Annual (Save 25%)',
          price: 269.99,
          currency: 'USD',
          period: 'P1Y',
          trialPeriod: 'P14D',
        },
      },
      {
        identifier: 'elite_annual',
        offeringIdentifier: 'default',
        product: {
          identifier: REVENUECAT_OFFERINGS.elite_annual,
          description: 'Elite - Annual (Save 30%)',
          price: 839.99,
          currency: 'USD',
          period: 'P1Y',
          trialPeriod: 'P30D',
        },
      },
    ];
  }

  async purchasePackage(packageIdentifier: string): Promise<boolean> {
    // In production: await Purchases.purchasePackage(package);
    console.log('Purchasing package:', packageIdentifier);
    
    // Simulate purchase
    await new Promise<void>((resolve) => setTimeout(() => resolve(), 1500));
    
    const tier = packageIdentifier.includes('elite') ? 'elite' 
      : packageIdentifier.includes('pro') ? 'pro'
      : packageIdentifier.includes('basic') ? 'basic'
      : 'free';
    
    useSubscriptionStore.getState().setTier(tier as any);
    return true;
  }

  async restorePurchases(): Promise<boolean> {
    // In production: await Purchases.restorePurchases();
    await new Promise<void>((resolve) => setTimeout(() => resolve(), 1000));
    return true;
  }

  async getCustomerInfo(): Promise<any> {
    // In production: return await Purchases.getCustomerInfo();
    return {
      entitlements: {
        active: {},
      },
    };
  }

  async syncPurchases() {
    // In production: await Purchases.syncPurchases();
    console.log('Syncing purchases with RevenueCat');
  }
}

export const revenueCatService = new RevenueCatService();
export { REVENUECAT_API_KEY, REVENUECAT_OFFERINGS };
