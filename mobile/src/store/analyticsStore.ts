import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { mmkvStorage } from '../lib/storage';

export interface AnalyticsEvent {
  id: string;
  event: string;
  properties: Record<string, any>;
  timestamp: string;
  sessionId: string;
}

export interface AnalyticsSummary {
  totalEvents: number;
  sessions: number;
  screenViews: Record<string, number>;
  featureUsage: Record<string, number>;
  conversionFunnel: {
    onboarding: number;
    firstSearch: number;
    firstSave: number;
    firstApply: number;
    subscription: number;
  };
}

interface AnalyticsState {
  events: AnalyticsEvent[];
  sessionId: string;
  isEnabled: boolean;
  trackEvent: (event: string, properties?: Record<string, any>) => void;
  trackScreen: (screen: string) => void;
  trackFeature: (feature: string) => void;
  trackConversion: (step: keyof AnalyticsSummary['conversionFunnel']) => void;
  toggleAnalytics: (enabled: boolean) => void;
  getSummary: () => AnalyticsSummary;
  clearEvents: () => void;
}

let sessionCounter = 0;

export const useAnalyticsStore = create<AnalyticsState>()(
  persist(
    (set, get) => ({
      events: [],
      sessionId: `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      isEnabled: true,

      trackEvent: (event, properties = {}) => {
        if (!get().isEnabled) return;
        const newEvent: AnalyticsEvent = {
          id: `evt-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          event,
          properties,
          timestamp: new Date().toISOString(),
          sessionId: get().sessionId,
        };
        set((state) => ({
          events: [...state.events.slice(-999), newEvent], // Keep last 1000 events
        }));
      },

      trackScreen: (screen) => {
        get().trackEvent('screen_view', { screen });
      },

      trackFeature: (feature) => {
        get().trackEvent('feature_used', { feature });
      },

      trackConversion: (step) => {
        get().trackEvent('conversion', { step });
      },

      toggleAnalytics: (enabled) => set({ isEnabled: enabled }),

      getSummary: () => {
        const events = get().events;
        const sessions = new Set(events.map((e) => e.sessionId)).size;
        const screenViews: Record<string, number> = {};
        const featureUsage: Record<string, number> = {};
        const funnel: AnalyticsSummary['conversionFunnel'] = {
          onboarding: 0,
          firstSearch: 0,
          firstSave: 0,
          firstApply: 0,
          subscription: 0,
        };

        events.forEach((e) => {
          if (e.event === 'screen_view' && e.properties.screen) {
            screenViews[e.properties.screen] = (screenViews[e.properties.screen] || 0) + 1;
          }
          if (e.event === 'feature_used' && e.properties.feature) {
            featureUsage[e.properties.feature] = (featureUsage[e.properties.feature] || 0) + 1;
          }
          if (e.event === 'conversion' && e.properties.step) {
            funnel[e.properties.step as keyof typeof funnel]++;
          }
        });

        return {
          totalEvents: events.length,
          sessions,
          screenViews,
          featureUsage,
          conversionFunnel: funnel,
        };
      },

      clearEvents: () => set({ events: [] }),
    }),
    {
      name: 'analytics-storage',
      storage: createJSONStorage(() => mmkvStorage),
    }
  )
);
