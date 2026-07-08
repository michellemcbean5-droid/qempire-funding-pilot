import { renderHook, act } from '@testing-library/react-native';
import { useSubscriptionStore } from '../src/store/subscriptionStore';

describe('SubscriptionStore', () => {
  beforeEach(() => {
    useSubscriptionStore.setState({
      tier: 'free',
      isLoading: false,
      promoCodes: [],
      referralInfo: null,
      masterCodeVerified: false,
      trialEndDate: null,
    });
  });

  it('should have default tier as free', () => {
    const { result } = renderHook(() => useSubscriptionStore());
    expect(result.current.tier).toBe('free');
  });

  it('should set tier correctly', () => {
    const { result } = renderHook(() => useSubscriptionStore());
    act(() => {
      result.current.setTier('pro');
    });
    expect(result.current.tier).toBe('pro');
  });

  it('should apply valid promo code', () => {
    const { result } = renderHook(() => useSubscriptionStore());
    act(() => {
      const success = result.current.applyPromoCode('FUNDING50');
      expect(success).toBe(true);
    });
    expect(result.current.tier).toBe('pro');
    expect(result.current.promoCodes).toHaveLength(1);
  });

  it('should reject invalid promo code', () => {
    const { result } = renderHook(() => useSubscriptionStore());
    act(() => {
      const success = result.current.applyPromoCode('INVALID');
      expect(success).toBe(false);
    });
    expect(result.current.tier).toBe('free');
  });

  it('should verify master code', () => {
    const { result } = renderHook(() => useSubscriptionStore());
    act(() => {
      const success = result.current.verifyMasterCode('QEMP1R3-MAST3R-2024-EL1T3');
      expect(success).toBe(true);
    });
    expect(result.current.tier).toBe('elite');
    expect(result.current.masterCodeVerified).toBe(true);
  });

  it('should reject invalid master code', () => {
    const { result } = renderHook(() => useSubscriptionStore());
    act(() => {
      const success = result.current.verifyMasterCode('wrong-code');
      expect(success).toBe(false);
    });
    expect(result.current.tier).toBe('free');
  });

  it('should check feature limits correctly', () => {
    const { result } = renderHook(() => useSubscriptionStore());
    expect(result.current.getFeatureLimit('fundingSearches')).toBe(5);
    expect(result.current.getFeatureLimit('applicationsPerMonth')).toBe(2);
    expect(result.current.canUseFeature('fundingSearches')).toBe(true);
  });

  it('should check tier comparison correctly', () => {
    const { result } = renderHook(() => useSubscriptionStore());
    expect(result.current.isTierAtLeast('free')).toBe(true);
    expect(result.current.isTierAtLeast('basic')).toBe(false);
    act(() => result.current.setTier('pro'));
    expect(result.current.isTierAtLeast('basic')).toBe(true);
    expect(result.current.isTierAtLeast('elite')).toBe(false);
  });

  it('should handle referral info', () => {
    const { result } = renderHook(() => useSubscriptionStore());
    act(() => {
      result.current.setReferralInfo({ code: 'REF-123', referralsCount: 0, rewardsEarned: 0 });
    });
    expect(result.current.referralInfo?.code).toBe('REF-123');
    act(() => {
      result.current.incrementReferral();
    });
    expect(result.current.referralInfo?.referralsCount).toBe(1);
    expect(result.current.referralInfo?.rewardsEarned).toBe(1);
  });
});
