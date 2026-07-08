import { renderHook, act } from '@testing-library/react-native';
import { useAnalyticsStore } from '../src/store/analyticsStore';

describe('AnalyticsStore', () => {
  beforeEach(() => {
    useAnalyticsStore.setState({
      events: [],
      sessionId: 'test-session',
      isEnabled: true,
    });
  });

  it('should track events', () => {
    const { result } = renderHook(() => useAnalyticsStore());
    act(() => {
      result.current.trackEvent('screen_view', { screen: 'Home' });
    });
    expect(result.current.events).toHaveLength(1);
    expect(result.current.events[0].event).toBe('screen_view');
  });

  it('should track screen views', () => {
    const { result } = renderHook(() => useAnalyticsStore());
    act(() => {
      result.current.trackScreen('Home');
      result.current.trackScreen('Profile');
    });
    expect(result.current.events).toHaveLength(2);
    expect(result.current.events[0].event).toBe('screen_view');
  });

  it('should track feature usage', () => {
    const { result } = renderHook(() => useAnalyticsStore());
    act(() => {
      result.current.trackFeature('ai_chat');
    });
    expect(result.current.events[0].event).toBe('feature_used');
  });

  it('should track conversions', () => {
    const { result } = renderHook(() => useAnalyticsStore());
    act(() => {
      result.current.trackConversion('onboarding');
      result.current.trackConversion('firstSearch');
    });
    expect(result.current.events).toHaveLength(2);
    expect(result.current.events[0].event).toBe('conversion');
  });

  it('should respect analytics toggle', () => {
    const { result } = renderHook(() => useAnalyticsStore());
    act(() => {
      result.current.toggleAnalytics(false);
      result.current.trackEvent('test');
    });
    expect(result.current.events).toHaveLength(0);
  });

  it('should generate summary', () => {
    const { result } = renderHook(() => useAnalyticsStore());
    act(() => {
      result.current.trackScreen('Home');
      result.current.trackScreen('Home');
      result.current.trackScreen('Profile');
      result.current.trackFeature('ai_chat');
      result.current.trackConversion('onboarding');
    });
    const summary = result.current.getSummary();
    expect(summary.totalEvents).toBe(5);
    expect(summary.screenViews['Home']).toBe(2);
    expect(summary.screenViews['Profile']).toBe(1);
    expect(summary.featureUsage['ai_chat']).toBe(1);
    expect(summary.conversionFunnel.onboarding).toBe(1);
  });

  it('should clear events', () => {
    const { result } = renderHook(() => useAnalyticsStore());
    act(() => {
      result.current.trackEvent('test');
      result.current.clearEvents();
    });
    expect(result.current.events).toHaveLength(0);
  });
});
