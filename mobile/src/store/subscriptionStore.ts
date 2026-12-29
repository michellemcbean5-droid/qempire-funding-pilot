import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { mmkvStorage } from '../lib/storage';

export type SubscriptionTier = 'free' | 'basic' | 'pro' | 'elite';

export interface PromoCode {
  code: string;
  tier: SubscriptionTier;
  discountPercent: number;
  expiresAt: string;
  used: boolean;
}

export interface ReferralInfo {
  code: string;
  referralsCount: number;
  rewardsEarned: number;
}

interface SubscriptionState {
  tier: SubscriptionTier;
  isLoading: boolean;
  promoCodes: PromoCode[];
  referralInfo: ReferralInfo | null;
  masterCodeVerified: boolean;
  trialEndDate: string | null;
  setTier: (tier: SubscriptionTier) => void;
  setLoading: (loading: boolean) => void;
  applyPromoCode: (code: string) => boolean;
  verifyMasterCode: (code: string) => boolean;
  setReferralInfo: (info: ReferralInfo) => void;
  incrementReferral: () => void;
  checkSubscription: () => Promise<void>;
  getFeatureLimit: (feature: string) => number;
  canUseFeature: (feature: string) => boolean;
  isTierAtLeast: (tier: SubscriptionTier) => boolean;
}

const FEATURE_LIMITS: Record<SubscriptionTier, Record<string, number>> = {
  free: {
    fundingSearches: 5,
    applicationsPerMonth: 2,
    aiGenerations: 10,
    documents: 3,
    teamMembers: 1,
    outreachEmails: 5,
    apiCalls: 0,
  },
  basic: {
    fundingSearches: 50,
    applicationsPerMonth: 10,
    aiGenerations: 100,
    documents: 20,
    teamMembers: 1,
    outreachEmails: 50,
    apiCalls: 100,
  },
  pro: {
    fundingSearches: 500,
    applicationsPerMonth: 100,
    aiGenerations: 1000,
    documents: 100,
    teamMembers: 5,
    outreachEmails: 500,
    apiCalls: 1000,
  },
  elite: {
    fundingSearches: -1, // unlimited
    applicationsPerMonth: -1,
    aiGenerations: -1,
    documents: -1,
    teamMembers: -1,
    outreachEmails: -1,
    apiCalls: -1,
  },
};

const VALID_PROMO_CODES: Record<string, { tier: SubscriptionTier; discount: number; days: number }> = {
  'FUNDING50': { tier: 'pro', discount: 50, days: 30 },
  'STARTUP2024': { tier: 'basic', discount: 100, days: 14 },
  'ELITEACCESS': { tier: 'elite', discount: 25, days: 30 },
  'QEMPIREPRO': { tier: 'pro', discount: 30, days: 30 },
};

const MASTER_ACCESS_CODE = 'QEMP1R3-MAST3R-2024-EL1T3';

export const useSubscriptionStore = create<SubscriptionState>()(
  persist(
    (set, get) => ({
      tier: 'free',
      isLoading: false,
      promoCodes: [],
      referralInfo: null,
      masterCodeVerified: false,
      trialEndDate: null,

      setTier: (tier) => set({ tier }),
      setLoading: (loading) => set({ isLoading: loading }),

      applyPromoCode: (code) => {
        const upperCode = code.toUpperCase().trim();
        const promo = VALID_PROMO_CODES[upperCode];
        if (!promo) return false;

        const existing = get().promoCodes.find((p) => p.code === upperCode);
        if (existing?.used) return false;

        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + promo.days);

        set((state) => ({
          tier: promo.tier,
          promoCodes: [
            ...state.promoCodes,
            {
              code: upperCode,
              tier: promo.tier,
              discountPercent: promo.discount,
              expiresAt: expiresAt.toISOString(),
              used: true,
            },
          ],
        }));
        return true;
      },

      verifyMasterCode: (code) => {
        if (code === MASTER_ACCESS_CODE) {
          set({ tier: 'elite', masterCodeVerified: true });
          return true;
        }
        return false;
      },

      setReferralInfo: (info) => set({ referralInfo: info }),

      incrementReferral: () => {
        const current = get().referralInfo;
        if (!current) return;
        set({
          referralInfo: {
            ...current,
            referralsCount: current.referralsCount + 1,
            rewardsEarned: current.rewardsEarned + 1,
          },
        });
      },

      checkSubscription: async () => {
        set({ isLoading: true });
        try {
          // In production, verify with backend/receipt validation
          await new Promise<void>((resolve) => setTimeout(() => resolve(), 800));
          // Check trial expiry
          const trialEnd = get().trialEndDate;
          if (trialEnd && new Date(trialEnd) < new Date()) {
            set({ tier: 'free', trialEndDate: null });
          }
        } catch (error) {
          console.error('Subscription check failed:', error);
        } finally {
          set({ isLoading: false });
        }
      },

      getFeatureLimit: (feature) => {
        const tier = get().tier;
        return FEATURE_LIMITS[tier][feature] ?? 0;
      },

      canUseFeature: (feature) => {
        const limit = get().getFeatureLimit(feature);
        return limit === -1 || limit > 0;
      },

      isTierAtLeast: (minTier) => {
        const tierOrder: SubscriptionTier[] = ['free', 'basic', 'pro', 'elite'];
        const currentIndex = tierOrder.indexOf(get().tier);
        const minIndex = tierOrder.indexOf(minTier);
        return currentIndex >= minIndex;
      },
    }),
    {
      name: 'subscription-storage',
      storage: createJSONStorage(() => mmkvStorage),
    }
  )
);
