import { useEffect, useCallback, useState } from 'react';
import { Platform } from 'react-native';
import * as RNIap from 'react-native-iap';
import { useSubscriptionStore } from '../store/subscriptionStore';

const ITEM_SKUS = Platform.select({
  ios: [
    'com.qempire.fundingpilot.basic',
    'com.qempire.fundingpilot.pro',
    'com.qempire.fundingpilot.elite',
  ],
  android: [
    'com.qempire.fundingpilot.basic',
    'com.qempire.fundingpilot.pro',
    'com.qempire.fundingpilot.elite',
  ],
  default: [],
});

export function useIAP() {
  const { setTier, setLoading } = useSubscriptionStore();
  const [products, setProducts] = useState<RNIap.Product[]>([]);
  const [subscriptions, setSubscriptions] = useState<RNIap.Subscription[]>([]);
  const [loading, setLocalLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const initIAP = async () => {
      if (Platform.OS === 'web') return;
      
      try {
        setLocalLoading(true);
        const result = await RNIap.initConnection();
        setConnected(result);
        
        const availableProducts = await RNIap.getProducts({ 
          skus: ITEM_SKUS || [] 
        });
        const availableSubscriptions = await RNIap.getSubscriptions({ 
          skus: ITEM_SKUS || [] 
        });
        
        setProducts(availableProducts);
        setSubscriptions(availableSubscriptions);
        setError(null);
      } catch (err: any) {
        console.warn('IAP init error:', err);
        setError(err?.message || 'Failed to initialize in-app purchases');
      } finally {
        setLocalLoading(false);
      }
    };

    initIAP();

    const purchaseUpdateSubscription = RNIap.purchaseUpdatedListener((purchase) => {
      console.log('Purchase updated:', purchase);
      const sku = purchase.productId;
      if (sku.includes('elite')) setTier('elite');
      else if (sku.includes('pro')) setTier('pro');
      else if (sku.includes('basic')) setTier('basic');
      
      // Acknowledge/finish transaction
      if (Platform.OS === 'android') {
        RNIap.finishTransaction({ purchase, isConsumable: false });
      } else {
        RNIap.finishTransaction({ purchase, isConsumable: false });
      }
    });

    const purchaseErrorSubscription = RNIap.purchaseErrorListener((error) => {
      console.error('Purchase error:', error);
      setError(error.message || 'Purchase failed');
    });

    return () => {
      purchaseUpdateSubscription.remove();
      purchaseErrorSubscription.remove();
      if (Platform.OS !== 'web') {
        RNIap.endConnection();
      }
    };
  }, [setTier]);

  const requestSubscription = useCallback(
    async (sku: string): Promise<void> => {
      if (Platform.OS === 'web') {
        throw new Error('IAP not available on web');
      }
      
      setLocalLoading(true);
      setError(null);
      setLoading(true);
      
      try {
        await RNIap.requestSubscription({
          sku,
          subscriptionOffers: Platform.OS === 'android' ? [
            {
              sku,
              offerToken: '',
            },
          ] : undefined,
        });
      } catch (err: any) {
        console.error('Purchase error:', err);
        setError(err?.message || 'Purchase failed. Please try again.');
        throw err;
      } finally {
        setLocalLoading(false);
        setLoading(false);
      }
    },
    [setLoading]
  );

  const getPurchaseHistory = useCallback(async () => {
    try {
      const history = await RNIap.getPurchaseHistory();
      return history;
    } catch (err) {
      console.warn('Purchase history error:', err);
      return [];
    }
  }, []);

  const restorePurchases = useCallback(async () => {
    try {
      setLocalLoading(true);
      const availablePurchases = await RNIap.getAvailablePurchases();
      
      // Determine highest tier from restored purchases
      let restoredTier: 'free' | 'basic' | 'pro' | 'elite' = 'free';
      for (const purchase of availablePurchases) {
        const sku = purchase.productId;
        if (sku.includes('elite')) restoredTier = 'elite';
        else if (sku.includes('pro') && restoredTier !== 'elite') restoredTier = 'pro';
        else if (sku.includes('basic') && restoredTier === 'free') restoredTier = 'basic';
      }
      
      setTier(restoredTier);
      return availablePurchases;
    } catch (err) {
      console.warn('Restore purchases error:', err);
      return [];
    } finally {
      setLocalLoading(false);
    }
  }, [setTier]);

  const getSubscriptionDetails = useCallback(() => {
    return subscriptions.map((sub) => ({
      sku: sub.productId,
      title: sub.title,
      description: sub.description,
      price: (sub as any).localizedPrice || (sub as any).price,
      currency: (sub as any).currency,
      period: (sub as any).subscriptionPeriodAndroid || (sub as any).subscriptionPeriodUnitIOS,
      freeTrial: (sub as any).freeTrialPeriodAndroid || (sub as any).introductoryPriceNumberOfPeriodsIOS,
    }));
  }, [subscriptions]);

  return {
    products,
    subscriptions,
    loading,
    error,
    connected,
    requestSubscription,
    getPurchaseHistory,
    restorePurchases,
    getSubscriptionDetails,
  };
}
