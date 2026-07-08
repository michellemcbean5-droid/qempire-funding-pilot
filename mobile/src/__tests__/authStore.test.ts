import { renderHook, act } from '@testing-library/react-native';
import { useAuthStore } from '../src/store/authStore';

describe('AuthStore', () => {
  beforeEach(() => {
    useAuthStore.setState({
      isAuthenticated: false,
      user: null,
      token: null,
      isLoading: false,
    });
  });

  it('should have default unauthenticated state', () => {
    const { result } = renderHook(() => useAuthStore());
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBeNull();
  });

  it('should login user', () => {
    const { result } = renderHook(() => useAuthStore());
    const mockUser = {
      id: '1',
      name: 'Test User',
      email: 'test@example.com',
      companyName: 'Test Corp',
      industry: 'Technology',
      fundingStage: 'Seed',
      revenue: '$100K - $500K',
      employees: '1-5',
      location: 'San Francisco, CA',
      onboardingComplete: false,
    };

    act(() => {
      result.current.login(mockUser, 'test-token');
    });

    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user).toEqual(mockUser);
    expect(result.current.token).toBe('test-token');
  });

  it('should logout user', () => {
    const { result } = renderHook(() => useAuthStore());
    act(() => {
      result.current.login({ id: '1', name: 'Test', email: 'test@test.com', companyName: 'Test', industry: 'Tech', fundingStage: 'Seed', revenue: '$100K', employees: '1-5', location: 'SF', onboardingComplete: false }, 'token');
    });
    act(() => {
      result.current.logout();
    });
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBeNull();
    expect(result.current.token).toBeNull();
  });

  it('should update profile', () => {
    const { result } = renderHook(() => useAuthStore());
    act(() => {
      result.current.login({ id: '1', name: 'Test', email: 'test@test.com', companyName: 'Test', industry: 'Tech', fundingStage: 'Seed', revenue: '$100K', employees: '1-5', location: 'SF', onboardingComplete: false }, 'token');
    });
    act(() => {
      result.current.updateProfile({ name: 'Updated Name' });
    });
    expect(result.current.user?.name).toBe('Updated Name');
  });

  it('should complete onboarding', () => {
    const { result } = renderHook(() => useAuthStore());
    act(() => {
      result.current.login({ id: '1', name: 'Test', email: 'test@test.com', companyName: 'Test', industry: 'Tech', fundingStage: 'Seed', revenue: '$100K', employees: '1-5', location: 'SF', onboardingComplete: false }, 'token');
    });
    act(() => {
      result.current.completeOnboarding();
    });
    expect(result.current.user?.onboardingComplete).toBe(true);
  });
});
