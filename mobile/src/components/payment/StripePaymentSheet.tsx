import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {
  useStripe,
  initPaymentSheet,
  presentPaymentSheet,
  confirmPaymentSheetPayment,
} from '@stripe/stripe-react-native';

export interface StripePaymentSheetProps {
  amount: number;
  currency?: string;
  label: string;
  onSuccess: (paymentIntentId: string) => void;
  onError: (error: Error) => void;
  onCancel?: () => void;
  testMode?: boolean;
}

/**
 * Reusable Stripe Payment Sheet component.
 *
 * Usage:
 *   <StripePaymentSheet
 *     amount={2999}
 *     currency="USD"
 *     label="Pro Subscription"
 *     onSuccess={(id) => console.log('paid', id)}
 *     onError={(e) => console.error(e)}
 *   />
 */
const StripePaymentSheet: React.FC<StripePaymentSheetProps> = ({
  amount,
  currency = 'USD',
  label,
  onSuccess,
  onError,
  onCancel,
  testMode = true,
}) => {
  const { loading: stripeLoading } = useStripe();
  const [isLoading, setIsLoading] = useState(false);
  const [paymentReady, setPaymentReady] = useState(false);

  const initializePaymentSheet = useCallback(async () => {
    setIsLoading(true);
    try {
      // In production, fetch clientSecret from your backend:
      // const { clientSecret, ephemeralKey, customer } = await fetchPaymentSheetParams();
      // For demo / test mode we use a placeholder that will be replaced by backend integration.
      const clientSecret = 'pi_test_placeholder_secret';

      const { error } = await initPaymentSheet({
        paymentIntentClientSecret: clientSecret,
        merchantDisplayName: 'Q-Empire FundingPilot',
        style: 'alwaysDark',
        allowsDelayedPaymentMethods: false,
        defaultBillingDetails: {
          name: 'Q-Empire Customer',
        },
      });

      if (error) {
        throw error;
      }

      setPaymentReady(true);
    } catch (err: any) {
      onError(err instanceof Error ? err : new Error(err?.message || 'Payment init failed'));
      Alert.alert('Payment Error', err?.message || 'Could not initialize payment sheet.');
    } finally {
      setIsLoading(false);
    }
  }, [onError]);

  const handlePresentPaymentSheet = useCallback(async () => {
    if (!paymentReady) {
      await initializePaymentSheet();
      return;
    }

    setIsLoading(true);
    try {
      const { error, paymentOption } = await presentPaymentSheet();

      if (error) {
        if (error.code === 'Canceled') {
          onCancel?.();
          return;
        }
        throw new Error(error.message);
      }

      // In production, confirm the payment on your backend and get the paymentIntentId
      const paymentIntentId = 'pi_test_confirmed_' + Date.now();
      onSuccess(paymentIntentId);
    } catch (err: any) {
      onError(err instanceof Error ? err : new Error(err?.message || 'Payment failed'));
      Alert.alert('Payment Failed', err?.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [paymentReady, initializePaymentSheet, onSuccess, onError, onCancel]);

  return (
    <View style={styles.container}>
      <View style={styles.amountRow}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.amount}>
          {(amount / 100).toLocaleString('en-US', {
            style: 'currency',
            currency: currency.toUpperCase(),
          })}
        </Text>
      </View>
      {testMode && (
        <Text style={styles.testBadge}>TEST MODE</Text>
      )}
      <TouchableOpacity
        style={[styles.payButton, isLoading && styles.payButtonDisabled]}
        onPress={handlePresentPaymentSheet}
        disabled={isLoading || stripeLoading}
        activeOpacity={0.8}
      >
        {isLoading || stripeLoading ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.payButtonText}>
            {paymentReady ? 'Pay with Card' : 'Initialize Payment'}
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  label: {
    color: '#f8fafc',
    fontSize: 16,
    fontWeight: '600',
  },
  amount: {
    color: '#f8fafc',
    fontSize: 20,
    fontWeight: '700',
  },
  testBadge: {
    color: '#f59e0b',
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
    letterSpacing: 1,
  },
  payButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  payButtonDisabled: {
    opacity: 0.6,
  },
  payButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default StripePaymentSheet;
