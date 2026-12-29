import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { mmkvStorage } from '../lib/storage';

export interface FundingOpportunity {
  id: string;
  title: string;
  description: string;
  amount: string;
  deadline: string;
  type: 'grant' | 'loan' | 'vc' | 'angel' | 'crowdfunding';
  eligibility: string[];
  matchScore: number;
  url: string;
  status: 'new' | 'saved' | 'applied' | 'rejected' | 'funded';
  aiSummary?: string;
  aiMatchReason?: string;
  createdAt: string;
}

export interface Application {
  id: string;
  opportunityId: string;
  status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected';
  content: string;
  aiGenerated: boolean;
  submittedAt?: string;
  createdAt: string;
}

interface FundingState {
  opportunities: FundingOpportunity[];
  applications: Application[];
  savedOpportunities: string[];
  isLoading: boolean;
  error: string | null;
  lastSync: string | null;
  addOpportunities: (opps: FundingOpportunity[]) => void;
  saveOpportunity: (id: string) => void;
  unsaveOpportunity: (id: string) => void;
  updateOpportunityStatus: (id: string, status: FundingOpportunity['status']) => void;
  addApplication: (app: Application) => void;
  updateApplication: (id: string, updates: Partial<Application>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setLastSync: (date: string) => void;
  clearCache: () => void;
}

export const useFundingStore = create<FundingState>()(
  persist(
    (set) => ({
      opportunities: [],
      applications: [],
      savedOpportunities: [],
      isLoading: false,
      error: null,
      lastSync: null,
      addOpportunities: (opps) =>
        set((state) => {
          // Dedupe by id: re-running a fetch (e.g. HomeScreen remounts)
          // previously appended the same opportunities again.
          const existingIds = new Set(state.opportunities.map((o) => o.id));
          const fresh = opps.filter((o) => !existingIds.has(o.id));
          return { opportunities: [...state.opportunities, ...fresh] };
        }),
      saveOpportunity: (id) =>
        set((state) => ({
          savedOpportunities: state.savedOpportunities.includes(id)
            ? state.savedOpportunities
            : [...state.savedOpportunities, id],
          opportunities: state.opportunities.map((o) =>
            o.id === id ? { ...o, status: 'saved' as const } : o
          ),
        })),
      unsaveOpportunity: (id) =>
        set((state) => ({
          savedOpportunities: state.savedOpportunities.filter((sid) => sid !== id),
          opportunities: state.opportunities.map((o) =>
            o.id === id ? { ...o, status: 'new' as const } : o
          ),
        })),
      updateOpportunityStatus: (id, status) =>
        set((state) => ({
          opportunities: state.opportunities.map((o) =>
            o.id === id ? { ...o, status } : o
          ),
        })),
      addApplication: (app) =>
        set((state) => ({
          applications: [...state.applications, app],
        })),
      updateApplication: (id, updates) =>
        set((state) => ({
          applications: state.applications.map((a) =>
            a.id === id ? { ...a, ...updates } : a
          ),
        })),
      setLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ error }),
      setLastSync: (date) => set({ lastSync: date }),
      clearCache: () =>
        set({
          opportunities: [],
          applications: [],
          savedOpportunities: [],
          lastSync: null,
        }),
    }),
    {
      name: 'funding-storage',
      storage: createJSONStorage(() => mmkvStorage),
    }
  )
);
