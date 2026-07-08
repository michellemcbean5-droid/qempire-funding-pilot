import { renderHook, act } from '@testing-library/react-native';
import { useNotificationStore } from '../src/store/notificationStore';

describe('NotificationStore', () => {
  beforeEach(() => {
    useNotificationStore.setState({
      notifications: [],
      unreadCount: 0,
      pushToken: null,
    });
  });

  it('should add notification', () => {
    const { result } = renderHook(() => useNotificationStore());
    const mockNotification = {
      id: '1',
      title: 'Test',
      body: 'Test body',
      type: 'funding' as const,
      read: false,
      createdAt: new Date().toISOString(),
    };
    act(() => {
      result.current.addNotification(mockNotification);
    });
    expect(result.current.notifications).toHaveLength(1);
    expect(result.current.unreadCount).toBe(1);
  });

  it('should mark notification as read', () => {
    const { result } = renderHook(() => useNotificationStore());
    act(() => {
      result.current.addNotification({
        id: '1',
        title: 'Test',
        body: 'Test body',
        type: 'funding',
        read: false,
        createdAt: new Date().toISOString(),
      });
      result.current.markAsRead('1');
    });
    expect(result.current.notifications[0].read).toBe(true);
    expect(result.current.unreadCount).toBe(0);
  });

  it('should mark all as read', () => {
    const { result } = renderHook(() => useNotificationStore());
    act(() => {
      result.current.addNotification({ id: '1', title: 'Test', body: 'Test', type: 'funding', read: false, createdAt: new Date().toISOString() });
      result.current.addNotification({ id: '2', title: 'Test2', body: 'Test2', type: 'system', read: false, createdAt: new Date().toISOString() });
      result.current.markAllAsRead();
    });
    expect(result.current.unreadCount).toBe(0);
    expect(result.current.notifications.every(n => n.read)).toBe(true);
  });

  it('should delete notification', () => {
    const { result } = renderHook(() => useNotificationStore());
    act(() => {
      result.current.addNotification({ id: '1', title: 'Test', body: 'Test', type: 'funding', read: false, createdAt: new Date().toISOString() });
      result.current.deleteNotification('1');
    });
    expect(result.current.notifications).toHaveLength(0);
  });

  it('should set push token', () => {
    const { result } = renderHook(() => useNotificationStore());
    act(() => {
      result.current.setPushToken('test-token-123');
    });
    expect(result.current.pushToken).toBe('test-token-123');
  });

  it('should get unread count', () => {
    const { result } = renderHook(() => useNotificationStore());
    act(() => {
      result.current.addNotification({ id: '1', title: 'Test', body: 'Test', type: 'funding', read: false, createdAt: new Date().toISOString() });
      result.current.addNotification({ id: '2', title: 'Test2', body: 'Test2', type: 'system', read: true, createdAt: new Date().toISOString() });
    });
    expect(result.current.getUnreadCount()).toBe(1);
  });
});
