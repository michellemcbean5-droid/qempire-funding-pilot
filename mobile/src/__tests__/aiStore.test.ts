import { renderHook, act } from '@testing-library/react-native';
import { useAIStore } from '../src/store/aiStore';

describe('AIStore', () => {
  beforeEach(() => {
    useAIStore.setState({
      insights: [],
      chatHistory: [],
      isGenerating: false,
      generationError: null,
      dailyQuota: 50,
      quotaUsed: 0,
    });
  });

  it('should add insight', () => {
    const { result } = renderHook(() => useAIStore());
    const mockInsight = {
      id: '1',
      type: 'funding_match' as const,
      title: 'Test Insight',
      content: 'Test content',
      confidence: 0.85,
      source: 'huggingface' as const,
      read: false,
      createdAt: new Date().toISOString(),
    };
    act(() => {
      result.current.addInsight(mockInsight);
    });
    expect(result.current.insights).toHaveLength(1);
    expect(result.current.insights[0].title).toBe('Test Insight');
  });

  it('should mark insight as read', () => {
    const { result } = renderHook(() => useAIStore());
    const mockInsight = {
      id: '1',
      type: 'funding_match' as const,
      title: 'Test Insight',
      content: 'Test content',
      confidence: 0.85,
      source: 'huggingface' as const,
      read: false,
      createdAt: new Date().toISOString(),
    };
    act(() => {
      result.current.addInsight(mockInsight);
      result.current.markInsightRead('1');
    });
    expect(result.current.insights[0].read).toBe(true);
  });

  it('should add chat message', () => {
    const { result } = renderHook(() => useAIStore());
    const mockMessage = {
      id: '1',
      role: 'user' as const,
      content: 'Hello',
      timestamp: new Date().toISOString(),
    };
    act(() => {
      result.current.addChatMessage(mockMessage);
    });
    expect(result.current.chatHistory).toHaveLength(1);
    expect(result.current.chatHistory[0].content).toBe('Hello');
  });

  it('should clear chat history', () => {
    const { result } = renderHook(() => useAIStore());
    act(() => {
      result.current.addChatMessage({ id: '1', role: 'user', content: 'Hello', timestamp: new Date().toISOString() });
      result.current.clearChatHistory();
    });
    expect(result.current.chatHistory).toHaveLength(0);
  });

  it('should track quota usage', () => {
    const { result } = renderHook(() => useAIStore());
    act(() => {
      result.current.incrementQuota();
      result.current.incrementQuota();
    });
    expect(result.current.quotaUsed).toBe(2);
  });

  it('should reset quota', () => {
    const { result } = renderHook(() => useAIStore());
    act(() => {
      result.current.incrementQuota();
      result.current.incrementQuota();
      result.current.resetQuota();
    });
    expect(result.current.quotaUsed).toBe(0);
  });

  it('should set generation state', () => {
    const { result } = renderHook(() => useAIStore());
    act(() => {
      result.current.setGenerating(true);
    });
    expect(result.current.isGenerating).toBe(true);
    act(() => {
      result.current.setGenerationError('Test error');
    });
    expect(result.current.generationError).toBe('Test error');
  });
});
