import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { mmkvStorage } from '../lib/storage';

export interface AIInsight {
  id: string;
  type: 'funding_match' | 'application_tip' | 'market_analysis' | 'competitor_alert' | 'deadline_reminder';
  title: string;
  content: string;
  confidence: number;
  source: 'huggingface' | 'local' | 'hybrid';
  read: boolean;
  createdAt: string;
}

export interface AIChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  sources?: string[];
}

interface AIState {
  insights: AIInsight[];
  chatHistory: AIChatMessage[];
  isGenerating: boolean;
  generationError: string | null;
  dailyQuota: number;
  quotaUsed: number;
  addInsight: (insight: AIInsight) => void;
  markInsightRead: (id: string) => void;
  addChatMessage: (message: AIChatMessage) => void;
  clearChatHistory: () => void;
  setGenerating: (generating: boolean) => void;
  setGenerationError: (error: string | null) => void;
  incrementQuota: () => void;
  resetQuota: () => void;
  setQuota: (used: number, total: number) => void;
}

export const useAIStore = create<AIState>()(
  persist(
    (set) => ({
      insights: [],
      chatHistory: [],
      isGenerating: false,
      generationError: null,
      dailyQuota: 50,
      quotaUsed: 0,
      addInsight: (insight) =>
        // Cap stored insights so persisted state stays bounded.
        set((state) => ({ insights: [insight, ...state.insights].slice(0, 200) })),
      markInsightRead: (id) =>
        set((state) => ({
          insights: state.insights.map((i) =>
            i.id === id ? { ...i, read: true } : i
          ),
        })),
      addChatMessage: (message) =>
        // Keep only the most recent 100 messages; the persisted history
        // previously grew without bound.
        set((state) => ({
          chatHistory: [...state.chatHistory, message].slice(-100),
        })),
      clearChatHistory: () => set({ chatHistory: [] }),
      setGenerating: (generating) => set({ isGenerating: generating }),
      setGenerationError: (error) => set({ generationError: error }),
      incrementQuota: () =>
        set((state) => ({ quotaUsed: state.quotaUsed + 1 })),
      resetQuota: () => set({ quotaUsed: 0 }),
      setQuota: (used, total) => set({ quotaUsed: used, dailyQuota: total }),
    }),
    {
      name: 'ai-storage',
      storage: createJSONStorage(() => mmkvStorage),
    }
  )
);
