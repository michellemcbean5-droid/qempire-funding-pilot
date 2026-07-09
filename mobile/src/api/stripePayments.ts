/**
 * Stripe Payment API module.
 *
 * Handles:
 *   - Creating payment intents (via backend)
 *   - Confirming card payments
 *   - Recording payment history
 *   - Refund requests
 *
 * All Stripe TEST keys are read from environment variables.
 */

import { Platform } from 'react-native';

// ------------------------------------------------------------------
// Types
// ------------------------------------------------------------------

export interface PaymentIntentParams {
  amount: number;
  currency: string;
  customerId?: string;
  metadata?: Record<string, string>;
}

export interface PaymentIntentResult {
  clientSecret: string;
  paymentIntentId: string;
  status: 'requires_confirmation' | 'succeeded' | 'requires_action';
}

export interface PaymentRecord {
  id: string;
  paymentIntentId: string;
  amount: number;
  currency: string;
  status: 'pending' | 'succeeded' | 'failed' | 'refunded';
  createdAt: string;
  description: string;
  receiptUrl?: string;
}

export interface RefundResult {
  refundId: string;
  paymentIntentId: string;
  amount: number;
  status: 'succeeded' | 'pending' | 'failed';
}

// ------------------------------------------------------------------
// Config (TEST keys only)
// ------------------------------------------------------------------

const STRIPE_PUBLISHABLE_KEY =
  process.env.STRIPE_PUBLISHABLE_KEY ||
  'pk_test_placeholder';

const API_BASE_URL =
  process.env.API_BASE_URL || 'https://api.qempire.com/v1';

// ------------------------------------------------------------------
// Helpers
// ------------------------------------------------------------------

function buildHeaders(): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    'X-Platform': Platform.OS,
    'X-App-Version': '2.0.0',
  };
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Unknown error' }));
    throw new Error(error.message || `HTTP ${response.status}`);
  }

  return response.json() as Promise<T>;
}

async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'GET',
    headers: buildHeaders(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Unknown error' }));
    throw new Error(error.message || `HTTP ${response.status}`);
  }

  return response.json() as Promise<T>;
}

// ------------------------------------------------------------------
// Payment Intent
// ------------------------------------------------------------------

/**
 * Create a payment intent on the backend.
 * Returns a clientSecret for the Payment Sheet.
 */
export async function createPaymentIntent(
  params: PaymentIntentParams
): Promise<PaymentIntentResult> {
  return post<PaymentIntentResult>('/payments/intent', {
    amount: params.amount,
    currency: params.currency.toLowerCase(),
    customer_id: params.customerId,
    metadata: {
      platform: Platform.OS,
      app_version: '2.0.0',
      ...params.metadata,
    },
  });
}

/**
 * Confirm a payment after the user completes the Payment Sheet.
 * In most flows this is handled server-side via webhook,
 * but this helper can be used for immediate client-side confirmation.
 */
export async function confirmPayment(
  paymentIntentId: string
): Promise<PaymentRecord> {
  return post<PaymentRecord>('/payments/confirm', {
    payment_intent_id: paymentIntentId,
  });
}

// ------------------------------------------------------------------
// Payment History
// ------------------------------------------------------------------

/**
 * Fetch payment history for the current user.
 */
export async function fetchPaymentHistory(): Promise<PaymentRecord[]> {
  return get<PaymentRecord[]>('/payments/history');
}

/**
 * Record a local payment (used when backend webhook confirms).
 */
export function recordLocalPayment(record: PaymentRecord): void {
  const existing = getLocalPaymentHistory();
  const updated = [record, ...existing];
  // In a real app, use secure storage (MMKV / AsyncStorage)
  // For now we use a simple in-memory cache
  _localPaymentCache = updated;
}

let _localPaymentCache: PaymentRecord[] = [];

export function getLocalPaymentHistory(): PaymentRecord[] {
  return _localPaymentCache;
}

export function clearLocalPaymentHistory(): void {
  _localPaymentCache = [];
}

// ------------------------------------------------------------------
// Refunds
// ------------------------------------------------------------------

/**
 * Request a refund for a payment.
 */
export async function requestRefund(
  paymentIntentId: string,
  amount?: number
): Promise<RefundResult> {
  return post<RefundResult>('/payments/refund', {
    payment_intent_id: paymentIntentId,
    amount,
  });
}

// ------------------------------------------------------------------
// Stripe Config
// ------------------------------------------------------------------

export function getStripePublishableKey(): string {
  return STRIPE_PUBLISHABLE_KEY;
}

export function isStripeConfigured(): boolean {
  return (
    typeof STRIPE_PUBLISHABLE_KEY === 'string' &&
    STRIPE_PUBLISHABLE_KEY.startsWith('pk_test_')
  );
}

// ------------------------------------------------------------------
// Subscription mapping (Stripe ↔ App tiers)
// ------------------------------------------------------------------

export const STRIPE_PRICE_IDS: Record<string, string> = {
  basic: 'price_test_basic_monthly',
  pro: 'price_test_pro_monthly',
  elite: 'price_test_elite_monthly',
};

export function getPriceIdForTier(tier: string): string | undefined {
  return STRIPE_PRICE_IDS[tier];
}

export function getAmountForTier(tier: string): number {
  switch (tier) {
    case 'basic':
      return 999; // $9.99
    case 'pro':
      return 2999; // $29.99
    case 'elite':
      return 9999; // $99.99
    default:
      return 0;
  }
}

export function getCurrencyForTier(_tier: string): string {
  return 'USD';
}
