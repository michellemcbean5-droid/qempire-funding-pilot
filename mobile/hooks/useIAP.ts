import { useEffect, useCallback, useState } from 'react';
import { Platform } from 'react-native';
import * as RNIap from 'react-native-iap';

const ITEM_SKUS = Platform.select({
  ios: [
    'com.qempire.fundingpilot.pro',
    'com.qempire.fundingpilot.enterprise',
  ],
  android: [
    'com.qempire.fundingpilot.pro',
    'com.qempire.fundingpilot.enterprise',
  ],
  default: [],
});

export function useIAP() {
  const [products, setProducts] = useState<RNIap.Product[]>([]);
  const [subscriptions, setSubscriptions] = useState<RNIap.Subscription[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initIAP = async () => {
      try {
        await RNIap.initConnection();
        const availableProducts = await RNIap.getProducts({ skus: ITEM_SKUS || [] });
        const availableSubscriptions = await RNIap.getSubscriptions({ skus: ITEM_SKUS || [] });
        setProducts(availableProducts);
        setSubscriptions(availableSubscriptions);
      } catch (err) {
        console.warn('IAP init error:', err);
        setError('Failed to initialize in-app purchases');
      }
    };

    if (Platform.OS !== 'web') {
      initIAP();
    }

    return () => {
      if (Platform.OS !== 'web') {
        RNIap.endConnection();
      }
    };
  }, []);

  const requestSubscription = useCallback(
    async (sku: string): Promise<void> => {
      setLoading(true);
      setError(null);
      try {
        await RNIap.requestSubscription({
          sku,
          subscriptionOffers: [
            {
              sku,
              offerToken: '',
            },
          ],
        });
      } catch (err) {
        console.error('Purchase error:', err);
        setError('Purchase failed. Please try again.');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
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
      const availablePurchases = await RNIap.getAvailablePurchases();
      return availablePurchases;
    } catch (err) {
      console.warn('Restore purchases error:', err);
      return [];
    }
  }, []);

  return {
    products,
    subscriptions,
    loading,
    error,
    requestSubscription,
    getPurchaseHistory,
    restorePurchases,
  };
}
