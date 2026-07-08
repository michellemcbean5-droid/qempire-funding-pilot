import { create } from 'zustand';

export type SubscriptionTier = 'free' | 'pro' | 'enterprise';

interface SubscriptionState {
  tier: SubscriptionTier;
  isLoading: boolean;
  setTier: (tier: SubscriptionTier) => void;
  setLoading: (loading: boolean) => void;
  checkSubscription: () => Promise<void>;
}

export const useSubscriptionStore = create<SubscriptionState>((set) => ({
  tier: 'free',
  isLoading: false,
  setTier: (tier) => set({ tier }),
  setLoading: (loading) => set({ isLoading: loading }),
  checkSubscription: async () => {
    // In a real app, verify with backend / Apple/Google receipt validation
    // This is a placeholder for subscription validation logic
    set({ isLoading: true });
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      // Mock: always free for now
      set({ tier: 'free', isLoading: false });
    } catch (error) {
      console.error('Subscription check failed:', error);
      set({ isLoading: false });
    }
  },
}));
