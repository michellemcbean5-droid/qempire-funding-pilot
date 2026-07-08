import { renderHook, act } from '@testing-library/react-native';
import { useFundingStore } from '../src/store/fundingStore';

describe('FundingStore', () => {
  const mockOpportunity = {
    id: '1',
    title: 'Test Grant',
    description: 'Test description',
    amount: '$100,000',
    deadline: '2025-01-01',
    type: 'grant' as const,
    eligibility: ['US-based'],
    matchScore: 85,
    url: 'https://test.com',
    status: 'new' as const,
    createdAt: new Date().toISOString(),
  };

  beforeEach(() => {
    useFundingStore.setState({
      opportunities: [],
      applications: [],
      savedOpportunities: [],
      isLoading: false,
      error: null,
      lastSync: null,
    });
  });

  it('should add opportunities', () => {
    const { result } = renderHook(() => useFundingStore());
    act(() => {
      result.current.addOpportunities([mockOpportunity]);
    });
    expect(result.current.opportunities).toHaveLength(1);
    expect(result.current.opportunities[0].title).toBe('Test Grant');
  });

  it('should save opportunity', () => {
    const { result } = renderHook(() => useFundingStore());
    act(() => {
      result.current.addOpportunities([mockOpportunity]);
      result.current.saveOpportunity('1');
    });
    expect(result.current.savedOpportunities).toContain('1');
    expect(result.current.opportunities[0].status).toBe('saved');
  });

  it('should unsave opportunity', () => {
    const { result } = renderHook(() => useFundingStore());
    act(() => {
      result.current.addOpportunities([mockOpportunity]);
      result.current.saveOpportunity('1');
      result.current.unsaveOpportunity('1');
    });
    expect(result.current.savedOpportunities).not.toContain('1');
    expect(result.current.opportunities[0].status).toBe('new');
  });

  it('should update opportunity status', () => {
    const { result } = renderHook(() => useFundingStore());
    act(() => {
      result.current.addOpportunities([mockOpportunity]);
      result.current.updateOpportunityStatus('1', 'applied');
    });
    expect(result.current.opportunities[0].status).toBe('applied');
  });

  it('should add application', () => {
    const { result } = renderHook(() => useFundingStore());
    const mockApplication = {
      id: 'app-1',
      opportunityId: '1',
      status: 'draft' as const,
      content: 'Test content',
      aiGenerated: false,
      createdAt: new Date().toISOString(),
    };
    act(() => {
      result.current.addApplication(mockApplication);
    });
    expect(result.current.applications).toHaveLength(1);
    expect(result.current.applications[0].content).toBe('Test content');
  });

  it('should update application', () => {
    const { result } = renderHook(() => useFundingStore());
    const mockApplication = {
      id: 'app-1',
      opportunityId: '1',
      status: 'draft' as const,
      content: 'Test content',
      aiGenerated: false,
      createdAt: new Date().toISOString(),
    };
    act(() => {
      result.current.addApplication(mockApplication);
      result.current.updateApplication('app-1', { status: 'submitted' as const, submittedAt: new Date().toISOString() });
    });
    expect(result.current.applications[0].status).toBe('submitted');
    expect(result.current.applications[0].submittedAt).toBeDefined();
  });

  it('should clear cache', () => {
    const { result } = renderHook(() => useFundingStore());
    act(() => {
      result.current.addOpportunities([mockOpportunity]);
      result.current.saveOpportunity('1');
      result.current.clearCache();
    });
    expect(result.current.opportunities).toHaveLength(0);
    expect(result.current.savedOpportunities).toHaveLength(0);
    expect(result.current.lastSync).toBeNull();
  });
});
