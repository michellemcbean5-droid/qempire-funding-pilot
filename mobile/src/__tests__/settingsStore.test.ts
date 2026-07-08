import { renderHook, act } from '@testing-library/react-native';
import { useSettingsStore } from '../src/store/settingsStore';

describe('SettingsStore', () => {
  beforeEach(() => {
    useSettingsStore.setState({
      settings: {
        theme: 'system',
        language: 'en',
        notificationsEnabled: true,
        emailNotifications: true,
        pushNotifications: true,
        hapticFeedback: true,
        dataSaver: false,
        biometricAuth: false,
        analyticsEnabled: true,
      },
      isOnboardingComplete: false,
      onboardingStep: 0,
    });
  });

  it('should have default settings', () => {
    const { result } = renderHook(() => useSettingsStore());
    expect(result.current.settings.theme).toBe('system');
    expect(result.current.settings.notificationsEnabled).toBe(true);
    expect(result.current.isOnboardingComplete).toBe(false);
  });

  it('should update settings', () => {
    const { result } = renderHook(() => useSettingsStore());
    act(() => {
      result.current.updateSettings({ theme: 'dark' });
    });
    expect(result.current.settings.theme).toBe('dark');
    expect(result.current.settings.language).toBe('en'); // unchanged
  });

  it('should complete onboarding', () => {
    const { result } = renderHook(() => useSettingsStore());
    act(() => {
      result.current.completeOnboarding();
    });
    expect(result.current.isOnboardingComplete).toBe(true);
    expect(result.current.onboardingStep).toBe(5);
  });

  it('should set onboarding step', () => {
    const { result } = renderHook(() => useSettingsStore());
    act(() => {
      result.current.setOnboardingStep(2);
    });
    expect(result.current.onboardingStep).toBe(2);
  });

  it('should reset onboarding', () => {
    const { result } = renderHook(() => useSettingsStore());
    act(() => {
      result.current.completeOnboarding();
      result.current.resetOnboarding();
    });
    expect(result.current.isOnboardingComplete).toBe(false);
    expect(result.current.onboardingStep).toBe(0);
  });
});
