import {
  getAmountForTier,
  getCurrencyForTier,
  getPriceIdForTier,
  getStripePublishableKey,
  isStripeConfigured,
  recordLocalPayment,
  getLocalPaymentHistory,
  clearLocalPaymentHistory,
  STRIPE_PRICE_IDS,
} from '../../api/stripePayments';

describe('stripePayments API', () => {
  beforeEach(() => {
    clearLocalPaymentHistory();
  });

  afterEach(() => {
    clearLocalPaymentHistory();
  });

  describe('getAmountForTier', () => {
    it('returns 999 for basic tier', () => {
      expect(getAmountForTier('basic')).toBe(999);
    });

    it('returns 2999 for pro tier', () => {
      expect(getAmountForTier('pro')).toBe(2999);
    });

    it('returns 9999 for elite tier', () => {
      expect(getAmountForTier('elite')).toBe(9999);
    });

    it('returns 0 for free tier', () => {
      expect(getAmountForTier('free')).toBe(0);
    });

    it('returns 0 for unknown tier', () => {
      expect(getAmountForTier('unknown')).toBe(0);
    });
  });

  describe('getCurrencyForTier', () => {
    it('returns USD for any tier', () => {
      expect(getCurrencyForTier('basic')).toBe('USD');
      expect(getCurrencyForTier('pro')).toBe('USD');
      expect(getCurrencyForTier('elite')).toBe('USD');
      expect(getCurrencyForTier('free')).toBe('USD');
    });
  });

  describe('getPriceIdForTier', () => {
    it('returns correct test price ID for basic', () => {
      expect(getPriceIdForTier('basic')).toBe('price_test_basic_monthly');
    });

    it('returns correct test price ID for pro', () => {
      expect(getPriceIdForTier('pro')).toBe('price_test_pro_monthly');
    });

    it('returns correct test price ID for elite', () => {
      expect(getPriceIdForTier('elite')).toBe('price_test_elite_monthly');
    });

    it('returns undefined for unknown tier', () => {
      expect(getPriceIdForTier('unknown')).toBeUndefined();
    });
  });

  describe('STRIPE_PRICE_IDS', () => {
    it('contains all expected tiers', () => {
      expect(Object.keys(STRIPE_PRICE_IDS)).toEqual(['basic', 'pro', 'elite']);
    });
  });

  describe('getStripePublishableKey', () => {
    it('returns a string', () => {
      const key = getStripePublishableKey();
      expect(typeof key).toBe('string');
    });
  });

  describe('isStripeConfigured', () => {
    it('returns true when key starts with pk_test_', () => {
      expect(isStripeConfigured()).toBe(true);
    });
  });

  describe('local payment history', () => {
    it('starts empty', () => {
      expect(getLocalPaymentHistory()).toEqual([]);
    });

    it('records a payment', () => {
      const record = {
        id: 'pay_123',
        paymentIntentId: 'pi_123',
        amount: 999,
        currency: 'USD',
        status: 'succeeded' as const,
        createdAt: '2024-01-01T00:00:00Z',
        description: 'Basic Subscription',
      };

      recordLocalPayment(record);
      const history = getLocalPaymentHistory();
      expect(history).toHaveLength(1);
      expect(history[0]).toMatchObject(record);
    });

    it('prepends new payments to history', () => {
      const record1 = {
        id: 'pay_1',
        paymentIntentId: 'pi_1',
        amount: 999,
        currency: 'USD',
        status: 'succeeded' as const,
        createdAt: '2024-01-01T00:00:00Z',
        description: 'Basic Subscription',
      };
      const record2 = {
        id: 'pay_2',
        paymentIntentId: 'pi_2',
        amount: 2999,
        currency: 'USD',
        status: 'succeeded' as const,
        createdAt: '2024-02-01T00:00:00Z',
        description: 'Pro Subscription',
      };

      recordLocalPayment(record1);
      recordLocalPayment(record2);
      const history = getLocalPaymentHistory();
      expect(history).toHaveLength(2);
      expect(history[0].id).toBe('pay_2');
      expect(history[1].id).toBe('pay_1');
    });

    it('clears history', () => {
      recordLocalPayment({
        id: 'pay_123',
        paymentIntentId: 'pi_123',
        amount: 999,
        currency: 'USD',
        status: 'succeeded',
        createdAt: '2024-01-01T00:00:00Z',
        description: 'Basic Subscription',
      });
      clearLocalPaymentHistory();
      expect(getLocalPaymentHistory()).toEqual([]);
    });
  });
});
