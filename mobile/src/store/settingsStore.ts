import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { mmkvStorage } from '../lib/storage';

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  language: string;
  notificationsEnabled: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
  hapticFeedback: boolean;
  dataSaver: boolean;
  biometricAuth: boolean;
  analyticsEnabled: boolean;
}

interface SettingsState {
  settings: AppSettings;
  isOnboardingComplete: boolean;
  onboardingStep: number;
  updateSettings: (settings: Partial<AppSettings>) => void;
  completeOnboarding: () => void;
  setOnboardingStep: (step: number) => void;
  resetOnboarding: () => void;
}

const defaultSettings: AppSettings = {
  theme: 'system',
  language: 'en',
  notificationsEnabled: true,
  emailNotifications: true,
  pushNotifications: true,
  hapticFeedback: true,
  dataSaver: false,
  biometricAuth: false,
  analyticsEnabled: true,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: defaultSettings,
      isOnboardingComplete: false,
      onboardingStep: 0,
      updateSettings: (newSettings) =>
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        })),
      completeOnboarding: () => set({ isOnboardingComplete: true, onboardingStep: 5 }),
      setOnboardingStep: (step) => set({ onboardingStep: step }),
      resetOnboarding: () => set({ isOnboardingComplete: false, onboardingStep: 0 }),
    }),
    {
      name: 'settings-storage',
      storage: createJSONStorage(() => mmkvStorage),
    }
  )
);
